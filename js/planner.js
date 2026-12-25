// Planlama ve rutin motoru: DOM'suz saf mantık (logic.js'ten sonra yüklenir).
(function (L) {
  const { addDays, parse } = L;
  const day = d => parse(d).getDay();
  const range = (from, to) => { const out = []; for (let d = from; d <= to; d = addDays(d, 1)) out.push(d); return out; };
  const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  const HEAVY = /Matematik|Geometri|Fizik|Kimya|Biyoloji/;
  const FINISHED = ['learned', 'review'];

  // Yeniden planlamanın dokunabileceği görev: otomatik üretilmiş, açık, elle değiştirilmemiş ve kilitsiz.
  const replaceable = t => (t.auto || t.sample) && L.open(t) && !t.manual && !t.locked && !t.routineId;

  const weekOf = date => ({ weekly: true, date: L.weekStart(date), endDate: addDays(L.weekStart(date), 6) });

  // Her dersin plandaki başlangıç–bitiş aralığı (0–1): TYT önce, AYT karşılığı TYT bitince; sosyal tarih/coğrafya ile başlar.
  const WINDOW = {
    'tyt-turkce': [0, .6], 'tyt-matematik': [0, .5], 'tyt-geometri': [.05, .6], 'tyt-fizik': [0, .45], 'tyt-kimya': [0, .45], 'tyt-biyoloji': [0, .45],
    'tyt-tarih': [0, .5], 'tyt-cografya': [0, .5], 'tyt-felsefe': [.3, .6], 'tyt-din-kulturu': [.4, .65],
    'ayt-matematik': [.5, 1], 'ayt-geometri': [.6, 1], 'ayt-fizik': [.45, 1], 'ayt-kimya': [.45, 1], 'ayt-biyoloji': [.45, 1],
    'ayt-edebiyat': [.3, 1], 'ayt-tarih': [.5, 1], 'ayt-cografya': [.5, 1], 'ayt-felsefe-grubu': [.6, 1], 'ayt-din-kulturu': [.65, 1],
  };
  // Bu derslerde AYT listesi TYT konularını aynı adla tekrar eder; ikinci kez planlanmaz.
  const SHARED = ['ayt-matematik', 'ayt-geometri', 'ayt-kimya'];
  // Adı TYT'de de geçse bile AYT düzeyinde ayrıca çalışılanlar.
  const KEEP = ['Analitik Geometri', 'Çember ve Daire'];
  const twin = (t, subjects, topics) => {
    if (!SHARED.includes(t.subjectId) || t.parentId || KEEP.includes(t.name)) return null;
    const id = t.subjectId.replace('ayt-', 'tyt-');
    return subjects.some(s => s.id === id && s.active && !s.archived)
      && topics.find(o => o.subjectId === id && !o.parentId && !o.archived && o.name === (t.name === 'Özel Dörtgenler' ? 'Dörtgenler' : t.name)) || null;
  };

  // Konunun iş yükü (1 kısa … 5 çok ağır). Kullanıcı konu düzenleme ekranından değiştirebilir.
  const LOADS = {
    5: 'Problemler',
    4: 'Türev|İntegral|Trigonometri|Fonksiyonlar|Limit|Paragraf|Organik Kimya|Çember ve Daire|Analitik Geometri|Katı Cisimler|Katı Cisimler (Uzay Geometri)|Permütasyon ve Kombinasyon|Kalıtım|Kuvvet, Tork ve Denge',
    3: 'Olasılık|Logaritma|Diziler|Polinomlar|2.Dereceden Denklemler|Parabol|2.Dereceden Eşitsizlikler|Özel Üçgenler|Üçgende Alan|Üçgende Eşlik – Benzerlik|Hareket ve Kuvvet|Elektrik ve Manyetizma|Newton’un Hareket Yasaları|Atışlar|İtme ve Momentum|Elektrik Alan ve Potansiyel|Manyetik Alan ve Manyetik Kuvvet|Optik|Kimyasal Hesaplamalar|Kimyasal Tepkimelerde Denge|Asit-Baz Dengesi|Gazlar|Modern Atom Teorisi|Canlılarda Enerji Dönüşümleri|Genden Proteine|Bitki Biyolojisi|Sinir Sistemi|Sindirim Sistemi|Sözcük Türleri',
    1: 'Fizik Bilimine Giriş|Kimya Bilimi|Kimya Her Yerde|Doğa ve Kimya|Canlıların Ortak Özellikleri|Tarih ve Zaman|Doğa ve İnsan|Mantık|Kümeler|Deltoid|Kare|Dikdörtgen|Eşkenar Dörtgen|Binom|Kütle Merkezi|Felsefe’nin Konusu|Doğal Afetler|Güncel Çevre Sorunları|Enerji Kaynakları ve Bilimsel Gelişmeler|Jeolojik Zamanlar',
  };
  const loadOf = t => +t.load || +Object.keys(LOADS).find(k => LOADS[k].split('|').includes(t.name)) || (/din-kulturu/.test(t.subjectId) ? 1 : 2);

  // Geciken plan görevlerini ders ders ileri kaydırır: dersin günleri (ya da haftaları) aynı yoğunlukta kalır, diğer dersler etkilenmez.
  // Elle taşınan / düzenlenen görevlere dokunulmaz. Değişen görevleri döner.
  function shift(tasks, today, end) {
    const out = [];
    const run = (mine, now, last, place) => {
      const move = (t, date) => { if (t.date !== date) out.push({ ...t, ...place(date) }); };
      const bySubject = new Map();
      for (const t of mine) bySubject.set(t.subjectId, [...(bySubject.get(t.subjectId) || []), t]);
      for (const list of bySubject.values()) {
        list.sort((a, b) => a.date.localeCompare(b.date) || a.order - b.order);
        if (list[0].date >= now) continue;
        const count = new Map();
        for (const t of list) if (t.date >= now) count.set(t.date, (count.get(t.date) || 0) + 1);
        // Haftalıkta bu hafta her zaman bir yer açar; günlükte dersin sıradaki günü kullanılır.
        const usual = Math.max(1, Math.round(list.length / (count.size + 1)));
        if (!count.size || (place === weekOf && !count.has(now))) count.set(now, place === weekOf ? 1 : usual);
        let i = 0, slot = now;
        for (const d of [...count.keys()].sort()) { slot = d; for (let n = count.get(d); n > 0 && i < list.length; n--) move(list[i++], d); }
        while (i < list.length) { // taşanlar birer hafta sonraya; bitiş tarihini geçmez
          if (!last || slot < last) { slot = addDays(slot, 7); if (last && slot > last) slot = last; for (let n = usual; n > 0 && i < list.length; n--) move(list[i++], slot); }
          else move(list[i++], last);
        }
      }
    };
    const thisWeek = L.weekStart(today);
    let studyDay = today;
    while (REVIEW_DAYS.includes(day(studyDay))) studyDay = addDays(studyDay, 1);
    run(tasks.filter(t => t.weekly && replaceable(t)), thisWeek, end && L.weekStart(end) > thisWeek ? L.weekStart(end) : null, weekOf);
    run(tasks.filter(t => !t.weekly && t.topicId && replaceable(t)), studyDay, end && end > today ? end : null, date => ({ date }));
    // Açık kalan haftalık soru çözümü görevleri bu haftaya gelir.
    for (const t of tasks) if (t.weekly && t.kind === 'practice' && !t.auto && !t.manual && !t.routineId && L.open(t) && t.date < thisWeek) out.push({ ...t, ...weekOf(thisWeek) });
    return out;
  }

  // Aynı güne birlikte verilecek konu grupları: TYT matematik 3, 3, sonra 2'şer; sözel 4–5; diğerleri zorluğa göre 2–3.
  const VERBAL = /din-kulturu|felsefe|tarih|cografya/;
  function groups(subjectId, list) {
    const out = [];
    for (let i = 0; i < list.length;) {
      const size = subjectId === 'tyt-matematik' ? (out.length < 2 ? 3 : 2)
        : subjectId === 'tyt-fizik' && out.length < 2 ? 2
        : /din-kulturu/.test(subjectId) ? 5 : VERBAL.test(subjectId) ? 4
        : list.slice(i, i + 2).some(t => loadOf(t) >= 3) ? 2 : 3;
      out.push(list.slice(i, i += size));
    }
    // Tek kalan konu önceki gruba eklenir.
    if (out.length > 1 && out.at(-1).length === 1 && subjectId !== 'tyt-matematik') out.at(-2).push(...out.pop());
    return out;
  }
  // Perşembe ara tekrar, pazar haftalık genel tekrar: bu günlere yeni konu konmaz.
  const REVIEW_DAYS = [0, 4];
  // TYT matematik haftanın hep aynı günlerine düşer.
  const MATH_DAYS = [1, 3, 5];
  // İlk iki gün sabittir: her derste grup sırasına göre hangi güne düşeceği.
  const OPENING = { 'tyt-matematik': [0, 1], 'tyt-fizik': [0, 1], 'tyt-turkce': [0], 'tyt-tarih': [1] };

  // Konu gruplarını bitirme tarihine kadar günlere dağıtır (pazar boş). Hiçbir şeyi yazmaz; önizleme döner.
  function plan({ subjects, topics, tasks, start, end, mark = 'auto' }) {
    const old = tasks.filter(replaceable);
    const kept = tasks.filter(t => !replaceable(t) && !t.archived && t.status !== 'skipped');
    const covered = new Set(kept.map(t => t.topicId).filter(Boolean));
    const reuse = new Map(old.map(t => [t.topicId, t]));
    const days = start <= end ? range(start, end).filter((d, i) => !i || !REVIEW_DAYS.includes(day(d))) : [];
    const n = days.length;

    const loadSum = list => list.reduce((a, t) => a + loadOf(t), 0);
    const queue = [], pool = [];
    for (const s of subjects.filter(s => s.active && !s.archived)) {
      const weight = { 3: 0.6, 2: 1, 1: 1.6 }[s.priority || 2];
      const mine = topics.filter(t => t.subjectId === s.id && !t.parentId && !t.archived && !FINISHED.includes(t.status) && !covered.has(t.id) && !twin(t, subjects, topics))
        .sort((a, b) => (b.priority || 2) - (a.priority || 2) || a.order - b.order);
      const [from, to] = WINDOW[s.id] || [0, 1], total = loadSum(mine);
      let sum = 0;
      groups(s.id, mine).forEach((group, i) => {
        const load = loadSum(group), fixed = OPENING[s.id]?.[i];
        // Öncelik, dersi kendi aralığı içinde öne veya geriye çeker.
        if (fixed !== undefined) queue.push(...group.map(t => ({ s, t, at: Math.min(fixed, Math.max(0, n - 1)) })));
        else pool.push({ s, group, load, at: from + (to - from) * ((sum + load / 2) / total) ** (1 / weight) });
        sum += load;
      });
    }
    // TYT matematik: üçüncü günden itibaren pazartesi, çarşamba, cuma birer grup.
    const rest = days.map((d, i) => i).slice(2), mathDays = rest.filter(i => MATH_DAYS.includes(day(days[i])));
    const math = pool.filter(q => q.s.id === 'tyt-matematik');
    const slots = math.length > mathDays.length ? rest : mathDays; // süre kısaysa matematik her güne girer
    math.forEach((q, k) => queue.push(...q.group.map(t => ({ s: q.s, t, at: slots[Math.floor(k * Math.min(1, slots.length / math.length))] ?? Math.max(0, n - 1) }))));
    // Diğer dersler: her çalışma gününe en az bir grup, art arda aynı ders gelmeden.
    const others = pool.filter(q => q.s.id !== 'tyt-matematik').sort((a, b) => a.at - b.at);
    const per = others.length / (rest.length || 1) || 1;
    let last = '';
    for (let k = 0; others.length; k++) {
      const i = Math.max(0, others.findIndex(q => q.s.id !== last));
      const [q] = others.splice(i, 1);
      last = q.s.id;
      queue.push(...q.group.map(t => ({ s: q.s, t, at: rest[Math.floor(k / per)] ?? Math.max(0, n - 1) })));
    }
    queue.sort((a, b) => a.at - b.at);

    const changes = [];
    const put = (n ? queue : []).map((q, i) => {
      const date = days[q.at], before = reuse.get(q.t.id);
      const title = `${q.s.exam} ${q.s.name}: ${q.t.name}`;
      if (before?.date !== date || before.weekly) changes.push({ title, from: before?.date || null, to: date });
      return {
        id: `${mark}-${q.t.id}`, actual: 0, status: 'todo', tags: [], est: q.t.est || 0, ...before,
        title: before?.title || title, subjectId: q.s.id, topicId: q.t.id, date, weekly: false, endDate: '',
        priority: q.t.priority || 2, order: i, [mark]: true,
      };
    });
    const ids = new Set(put.map(t => t.id));
    const del = old.filter(t => !ids.has(t.id)).map(t => t.id);
    return { put, del, changes, days: n, unplaced: n ? [] : queue.map(q => q.t.name) };
  }

  // Bitirilen konu çalışmasına o konunun soru çözümü görevini açar; tik geri alınırsa dokunulmamışını siler.
  function practice(tasks, today, since) {
    const put = [], del = [];
    const byId = new Map(tasks.map(t => [t.id, t]));
    const openTopics = new Set(tasks.filter(t => t.kind === 'practice' && L.open(t)).map(t => t.topicId));
    for (const t of tasks) {
      if (!t.topicId || t.routineId || (t.kind || 'study') !== 'study') continue;
      if (t.status === 'done' && !t.practiced && !t.archived && t.doneAt >= since) {
        if (!openTopics.has(t.topicId)) {
          openTopics.add(t.topicId);
          put.push({
            id: `p-${t.id}`, kind: 'practice', title: `${t.title} – soru çözümü`, subjectId: t.subjectId, topicId: t.topicId,
            ...weekOf(addDays(today, 2)), // hafta sonu bitirilen konu sonraki haftaya
            est: 0, actual: 0, priority: t.priority || 2, status: 'todo', tags: [], order: (t.order || 0) + 0.5,
          });
        }
        put.push({ ...t, practiced: true });
      } else if (t.status !== 'done' && t.practiced) {
        const p = byId.get(`p-${t.id}`);
        if (p && p.status === 'todo' && !p.manual) { del.push(p.id); put.push({ ...t, practiced: false }); }
      }
    }
    return { put, del };
  }

  // İlk açılıştaki örnek 16 haftalık plan.
  const samplePlan = (subjects, topics, start) =>
    plan({ subjects, topics, tasks: [], start, end: addDays(start, 111), mark: 'sample' }).put;

  // Rutinin o gün bir tekrarı var mı?
  function occurs(r, date, weekdays = [1, 2, 3, 4, 5, 6]) {
    if (date < r.start) return false;
    const work = weekdays.length ? weekdays : [0, 1, 2, 3, 4, 5, 6];
    // n tekrarı bir dizinin içine eşit aralıkla yay.
    const spread = (list, n) => Array.from({ length: Math.min(n, list.length) }, (_, i) => list[Math.floor((i + 0.5) * list.length / Math.min(n, list.length))]);
    switch (r.freq) {
      case 'daily': return true;
      case 'weekdays': return (r.days || []).includes(day(date));
      case 'every': return diffDays(r.start, date) % Math.max(1, r.n || 1) === 0;
      case 'perWeek': { const w = L.weekStart(date); return spread(range(w, addDays(w, 6)).filter(d => work.includes(day(d))), r.n || 1).includes(date); }
      case 'perMonth': {
        const first = date.slice(0, 8) + '01', d = parse(first);
        const last = L.iso(new Date(d.getFullYear(), d.getMonth() + 1, 0));
        return spread(range(first, last).filter(x => work.includes(day(x))), r.n || 1).includes(date);
      }
      case 'dates': return (r.dates || []).includes(date);
      default: return false;
    }
  }

  // Sınavın aktif derslerindeki ana konuların yüzde kaçı öğrenildi.
  function progress(subjects, topics, exam, only) {
    const active = new Set(subjects.filter(s => s.exam === exam && s.active && !s.archived).map(s => s.id));
    const list = topics.filter(t => active.has(t.subjectId) && (!only || t.subjectId === only) && !t.parentId && !t.archived);
    return list.length ? Math.floor(100 * list.filter(t => FINISHED.includes(t.status) || FINISHED.includes(twin(t, subjects, topics)?.status)).length / list.length) : 0;
  }

  const conditionMet = (r, pct) => !r.exam || (pct[r.exam] >= (r.min || 0) && pct[r.exam] < (r.max || 101));
  const untouched = (t, today) => t.status === 'todo' && !t.manual && t.date >= today;

  // Rutinlerden eksik görevleri üretir. Tekrar çalıştırmak güvenlidir (boş sonuç döner).
  // `until`: bu tarihe kadar üretildi; silinen/taşınan görev yeniden doğmaz.
  function generate(routines, tasks, { today, horizon = 14, weekdays, pct }) {
    const out = [], del = [], changed = [];
    const ids = new Set(tasks.map(t => t.id));
    const make = (r, key, date) => ({
      id: `r-${r.id}-${key}`, routineId: r.id, routineDate: key, kind: r.kind || 'study', title: r.title,
      subjectId: r.subjectId || '', topicId: r.topicId || '', date, est: r.est || 0, actual: 0,
      priority: r.priority || 2, status: 'todo', tags: [], order: 1e6 + out.length,
    });
    for (const r of routines) {
      const active = !r.paused && !r.archived && conditionMet(r, pct);
      if (!active) {
        del.push(...tasks.filter(t => t.routineId === r.id && untouched(t, today)).map(t => t.id));
        if (r.until >= today) changed.push({ ...r, until: addDays(today, -1) });
        continue;
      }
      if (r.freq === 'after') {
        const handled = new Set(r.handled || []);
        const triggers = tasks.filter(t => t.status === 'done' && t.doneAt >= r.start && t.routineId !== r.id && !handled.has(t.id)
          && (r.after === 'trial' ? t.kind === 'trial' : t.routineId === r.after));
        for (const t of triggers) {
          // Deneme sonucu girilirken analiz görevi zaten açıldıysa ikincisini üretme.
        const covered = r.after === 'trial' && tasks.some(a => a.trialId && a.trialDate === t.doneAt && L.open(a));
        if (!covered && !ids.has(`r-${r.id}-${t.id}`)) out.push(make(r, t.id, today));
          handled.add(t.id);
        }
        if (triggers.length) changed.push({ ...r, handled: [...handled] });
        continue;
      }
      // Deneme takvimi sınava kadar görünsün diye denemeler daha ileriye üretilir.
      const horizonEnd = addDays(today, (r.kind === 'trial' ? 200 : horizon) - 1), end = r.end && r.end < horizonEnd ? r.end : horizonEnd;
      const from = [today, r.start, r.until ? addDays(r.until, 1) : r.start].sort().pop();
      for (const d of range(from, end)) {
        if (!occurs(r, d, weekdays) || (r.skip || []).includes(d) || ids.has(`r-${r.id}-${d}`)) continue;
        out.push(make(r, d, d));
      }
      if (!r.until || r.until < end) changed.push({ ...r, until: end });
    }
    return { tasks: out, del, routines: changed };
  }

  // Taşınan rutin görevi, hedef günün normal tekrarıyla çakışıyor mu?
  function collision(task, routine, tasks, weekdays) {
    if (!routine || task.date === task.routineDate || (routine.skip || []).includes(task.date)) return null;
    const other = tasks.find(t => t.id !== task.id && t.routineId === routine.id && t.date === task.date && L.open(t));
    if (other) return { other, est: other.est };
    const upcoming = !(routine.until >= task.date) && !routine.paused && occurs(routine, task.date, weekdays);
    return upcoming ? { other: null, est: routine.est } : null;
  }

  // Problem çözümü denklem bilmeyi ister: rutin, Denklem Çözme'nin planlandığı günden önce başlamaz.
  function gateProblem(routines, topics, tasks, today) {
    const topic = topics.find(t => t.subjectId === 'tyt-matematik' && t.name === 'Denklem Çözme');
    const task = topic && tasks.find(t => t.topicId === topic.id && !t.routineId && t.kind !== 'practice' && !t.archived);
    const start = !topic || FINISHED.includes(topic.status) ? null : task?.status === 'done' ? task.doneAt || today : task?.date;
    const put = [], del = [];
    if (!start) return { put, del };
    for (const r of routines.filter(r => !r.custom && r.title.startsWith('Problem') && r.start !== start)) {
      put.push({ ...r, start, until: '' });
      del.push(...tasks.filter(t => t.routineId === r.id && t.status === 'todo' && !t.manual && t.date < start).map(t => t.id));
    }
    return { put, del };
  }

  Object.assign(L, { gateProblem, twin, loadOf, shift, range, diffDays, replaceable, weekOf, plan, practice, samplePlan, occurs, progress, generate, collision });
})(globalThis.L);
