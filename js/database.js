// IndexedDB + bellekteki kopya. Ekranlar S'den okur; her yazma DB'ye gider, sonra S güncellenir.
// Kaynak verisi (subjects/topics/dist, source:'seed') ile kullanıcı verisi (edits, source:'user') ayrıdır:
// kaynak güncellemesi yalnız seed kayıtlarını yazar.
const DB = (() => {
  let db, changed;
  const S = {};
  const done = tx => new Promise((res, rej) => { tx.oncomplete = res; tx.onabort = tx.onerror = () => rej(tx.error); });

  async function write(ops) { // [store, 'put'|'delete'|'clear', değer]
    if (!ops.length) return;
    if (db) {
      const tx = db.transaction([...new Set(ops.map(o => o[0]))], 'readwrite');
      for (const [store, op, value] of ops) tx.objectStore(store)[op](...(op === 'clear' ? [] : [value]));
      await done(tx);
    }
    for (const [store, op, value] of ops) {
      if (op === 'clear') S[store].clear();
      else if (op === 'delete') S[store].delete(value);
      else S[store].set(value.id, value);
    }
    changed?.();
  }
  const put = (store, ...rows) => write(rows.map(r => {
    const now = new Date().toISOString();
    return [store, 'put', { ...r, createdAt: r.createdAt || now, updatedAt: now }];
  }));
  const del = (store, ...ids) => write(ids.map(id => [store, 'delete', id]));

  async function load() {
    if (!db) return L.STORES.forEach(name => { S[name] = new Map(); });
    const tx = db.transaction(L.STORES);
    await Promise.all(L.STORES.map(name => new Promise((res, rej) => {
      const req = tx.objectStore(name).getAll();
      req.onsuccess = () => { S[name] = new Map(req.result.map(r => [r.id, r])); res(); };
      req.onerror = () => rej(req.error);
    })));
  }

  async function seed() {
    const info = S.meta.get('seed');
    if (info && info.version >= SEED.version) { await weekly(); return reorder(); }
    const ops = ['subjects', 'topics', 'dist'].flatMap(store => SEED[store].map(r => [store, 'put', r]));
    ops.push(['meta', 'put', { id: 'seed', version: SEED.version }]);
    if (!info) {
      const today = L.iso(new Date());
      ops.push(...L.plan({ subjects: SEED.subjects, topics: SEED.topics, tasks: [], start: today, end: today < L.FINISH ? L.FINISH : L.addDays(today, 111), mark: 'sample' }).put.map(t => ['tasks', 'put', t]));
    }
    await write(ops);
    await weekly();
    await reorder();
  }

  // Bir kerelik geçiş: dokunulmamış plan görevleri haftalık olur, günlük soru çözümü rutinleri eklenir.
  async function weekly() {
    if (S.meta.has('weekly')) return;
    const today = L.iso(new Date()), now = new Date().toISOString();
    const ops = [...S.tasks.values()].filter(L.replaceable).map(t => ['tasks', 'put', { ...t, ...L.weekOf(t.date) }]);
    if (!S.routines.size) {
      ops.push(...[['daily-paragraf', 'Paragraf soru çözümü'], ['daily-problem', 'Problem soru çözümü']].map(([id, title]) =>
        ['routines', 'put', { id, title, freq: 'daily', kind: 'practice', est: 0, priority: 2, start: today, createdAt: now }]));
    }
    ops.push(['meta', 'put', { id: 'weekly', since: today }]);
    await write(ops);
  }

  // Bir kerelik: dokunulmamış plan görevleri yeni ders sırasına göre haftalara yeniden dağıtılır.
  async function reorder() {
    if (S.meta.has('season')) return knowledge();
    const all = name => [...S[name].values()].map(r => ({ ...r, ...S.edits.get(r.id) })).sort((a, b) => a.order - b.order);
    const today = L.iso(new Date()), now = new Date().toISOString();
    const ops = [['meta', 'put', { id: 'season' }]];
    // 2027 sezonu: sınav tarihleri (ÖSYM takvimi), deneme rutinleri ve konu bitiş tarihi.
    if (today < L.YKS) {
      const settings = S.meta.get('settings') || {};
      const finish = settings.examDate > today ? settings.examDate : today < L.FINISH ? L.FINISH : L.YKS;
      ops.push(['meta', 'put', { ...settings, id: 'settings', examDate: finish }]);
      ops.push(...L.DATES.map(([id, type, date, title]) => ['events', 'put', { id, type, date, title, createdAt: now }]));
      if (![...S.routines.values()].some(r => r.kind === 'trial')) ops.push(...L.trialRoutines(today).map(r => ['routines', 'put', { ...r, createdAt: now }]));
      const tasks = [...S.tasks.values()];
      if (tasks.some(L.replaceable)) {
        const r = L.plan({ subjects: all('subjects'), topics: all('topics'), tasks, start: today, end: finish });
        ops.push(...r.del.map(id => ['tasks', 'delete', id]), ...r.put.map(t => ['tasks', 'put', t]));
      }
    }
    await write(ops);
    await knowledge();
  }

  // Hazır kartların bilgisi konu özetlerine taşındı: dokunulmamış olanlar arşivlenir (silinmez).
  async function knowledge() {
    if (S.meta.has('knowledge-merged')) return regroup();
    const ops = L.knowledgeCards('').flatMap(k => {
      const c = S.cards.get(k.id);
      return c && c.front === k.front && !c.back && !c.history?.length && !c.review && !c.topicId ? [['cards', 'put', { ...c, archived: true }]] : [];
    });
    await write([...ops, ['meta', 'put', { id: 'knowledge-merged' }]]);
    await regroup();
  }

  async function regroup() {
    if (S.meta.has('timetable')) return schedule();
    const all = name => [...S[name].values()].map(r => ({ ...r, ...S.edits.get(r.id) })).sort((a, b) => a.order - b.order);
    const today = L.iso(new Date()), end = S.meta.get('settings')?.examDate, tasks = [...S.tasks.values()];
    const ops = [['meta', 'put', { id: 'timetable' }]];
    const now = new Date().toISOString();
    for (const [id, title, day, est] of [['review-mid', 'Ara tekrar', 4, 45], ['review-week', 'Haftalık genel tekrar', 0, 90]]) {
      if (![...S.routines.values()].some(r => r.title === title)) ops.push(['routines', 'put', { id, title, freq: 'weekdays', days: [day], kind: 'review', est, priority: 2, start: today, createdAt: now }]);
    }
    if (tasks.some(L.replaceable) && (end || L.FINISH) > today) {
      const r = L.plan({ subjects: all('subjects'), topics: all('topics'), tasks, start: today, end: end > today ? end : L.FINISH });
      ops.push(...r.del.map(id => ['tasks', 'delete', id]), ...r.put.map(t => ['tasks', 'put', t]));
    }
    await write(ops);
    await schedule();
  }

  // Deneme rutinlerini plana göre kurar: 3 günde bir TYT, TYT konularının son gününden sonra başlar.
  async function syncTrials(reset) {
    const today = L.iso(new Date()), now = new Date().toISOString(), tasks = [...S.tasks.values()];
    const tytDone = tasks.filter(t => t.topicId && !t.routineId && t.subjectId?.startsWith('tyt-') && !['practice', 'review'].includes(t.kind))
      .map(t => t.date).sort().at(-1);
    // Elle değiştirilen ya da silinen deneme rutinine dokunulmaz (reset: varsayılana dön).
    const removed = reset ? [] : S.meta.get('trials-removed')?.ids || [];
    const kept = reset ? [] : [...S.routines.values()].filter(r => r.custom).map(r => r.id);
    const fresh = L.trialRoutines(today, tytDone).filter(r => !removed.includes(r.id) && !kept.includes(r.id)).map(r => {
      const old = S.routines.get(r.id);
      return { ...r, paused: old?.paused, skip: old?.skip, handled: old?.handled, createdAt: old?.createdAt || now };
    });
    const ids = L.TRIAL_IDS.filter(id => !kept.includes(id));
    const stale = tasks.filter(t => ids.includes(t.routineId) && t.status === 'todo' && !t.manual && t.date >= today);
    await write([
      ...stale.map(t => ['tasks', 'delete', t.id]),
      ...ids.filter(id => S.routines.has(id) && !fresh.some(r => r.id === id)).map(id => ['routines', 'delete', id]),
      ...(reset ? [['meta', 'delete', 'trials-removed']] : []),
      ...fresh.map(r => ['routines', 'put', r]),
    ]);
  }

  // Bir kerelik: konular mart ortasında biter, deneme takvimi buna göre kurulur.
  async function schedule() {
    if (S.meta.has('trials')) return;
    const all = name => [...S[name].values()].map(r => ({ ...r, ...S.edits.get(r.id) })).sort((a, b) => a.order - b.order);
    const today = L.iso(new Date()), end = '2027-03-15', tasks = [...S.tasks.values()];
    const ops = [['meta', 'put', { id: 'trials' }]];
    if (today < end) {
      ops.push(['meta', 'put', { ...S.meta.get('settings'), id: 'settings', examDate: end }]);
      if (tasks.some(L.replaceable)) {
        const r = L.plan({ subjects: all('subjects'), topics: all('topics'), tasks, start: today, end });
        ops.push(...r.del.map(id => ['tasks', 'delete', id]), ...r.put.map(t => ['tasks', 'put', t]));
      }
    }
    await write(ops);
    await syncTrials();
  }

  // Tarayıcı depolamayı tümden yasaklarsa (telefonda dosya önizlemesi gibi) uygulama yalnız bellekte çalışır.
  const denied = e => e?.name === 'SecurityError' || typeof indexedDB === 'undefined';
  const open = () => new Promise((res, rej) => {
      const req = indexedDB.open('yks-planner', 4);
      req.onupgradeneeded = () => L.STORES.filter(n => !req.result.objectStoreNames.contains(n))
        .forEach(n => req.result.createObjectStore(n, { keyPath: 'id' }));
      req.onblocked = () => rej(new Error('Uygulamanın açık diğer sekmelerini kapatıp sayfayı yenile'));
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    });

  async function init() {
    try { db = await open(); }
    catch (e) { if (!denied(e)) throw e; db = null; }
    if (db) db.onversionchange = () => db.close();
    await load();
    await seed();
  }

  const toDataUrl = blob => new Promise((res, rej) => {
    const reader = new FileReader();
    reader.onload = () => res(reader.result);
    reader.onerror = () => rej(reader.error);
    reader.readAsDataURL(blob);
  });

  // Yedekte dosyalar metne (data URL) çevrilir.
  async function exportData() {
    const stores = Object.fromEntries(L.STORES.map(n => [n, [...S[n].values()]]));
    stores.files = await Promise.all(stores.files.map(async ({ blob, ...f }) => ({ ...f, data: await toDataUrl(blob) })));
    return { app: 'yks-planner', exportedAt: new Date().toISOString(), stores };
  }

  // Tek işlemde temizle + yaz: yarıda kalırsa eski veri durur.
  async function replaceAll(stores) {
    const files = await Promise.all(stores.files.map(async ({ data, ...f }) => ({ ...f, blob: await (await fetch(data)).blob() })));
    const all = { ...stores, files };
    await write(L.STORES.flatMap(n => [[n, 'clear'], ...all[n].map(r => [n, 'put', r])]));
    await seed(); // eski yedek haftalık düzene geçsin
  }

  async function reset() {
    await write(L.STORES.map(n => [n, 'clear']));
    await seed();
  }

  return { S, get volatile() { return !db; }, syncTrials, onChange: fn => { changed = fn; }, init, put, del, write, exportData, replaceAll, reset };
})();
