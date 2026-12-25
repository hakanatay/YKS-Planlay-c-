// Rutinler sayfası ve otomatik planlama penceresi.
const FREQ = { daily: 'Her gün', weekdays: 'Haftanın belirli günleri', every: 'Her X günde bir', perWeek: 'Haftada X kez', perMonth: 'Ayda X kez', dates: 'Belirli tarihlerde', after: 'Bir görev tamamlandığında' };
const DATE_RE = /\d{4}-\d{2}-\d{2}/g;

const examDate = () => [settings().examDate, L.FINISH, L.YKS, L.addDays(today(), 111)]
  .find(d => d && d > today());

function describe(r) {
  const what = {
    weekdays: () => DAYS.filter(([v]) => (r.days || []).includes(v)).map(x => x[1]).join(', '),
    every: () => `Her ${r.n} günde bir`, perWeek: () => `Haftada ${r.n} kez`, perMonth: () => `Ayda ${r.n} kez`,
    dates: () => (r.dates || []).map(d => fmtDate(d)).join(', '),
    after: () => `${r.after === 'trial' ? 'Deneme' : S.routines.get(r.after)?.title || '?'} tamamlanınca`,
  }[r.freq]?.() || FREQ[r.freq];
  // Aynı adlı deneme rutinleri tarih aralığından ayırt edilir.
  const span = r.end ? ` · ${fmtDate(r.start)} – ${fmtDate(r.end)}` : '';
  return what + span + (r.exam ? ` · ${r.exam} %${r.min || 0}${r.max ? '–' + r.max : '+'} iken` : '');
}

// Elle dokunulmamış gelecek görevleri siler; rutin bir sonraki senkronda yeniden üretir.
const clearFuture = id => DB.del('tasks', ...[...S.tasks.values()]
  .filter(t => t.routineId === id && t.status === 'todo' && !t.manual && t.date >= today()).map(t => t.id));

function routineForm(r) {
  const x = r || { title: '', freq: 'daily', days: [1], n: 2, priority: 2, kind: 'study', start: today() };
  const el = form(r ? 'Rutini düzenle' : 'Yeni rutin', [
    { name: 'title', label: 'Başlık', value: x.title, required: true },
    { name: 'freq', label: 'Sıklık', type: 'select', options: Object.entries(FREQ), value: x.freq },
    { name: 'start', label: 'Başlangıç', type: 'date', value: x.start, required: true },
    { name: 'end', label: 'Bitiş (boş = süresiz)', type: 'date', value: x.end || '' },
    { name: 'days', label: 'Günler', type: 'days', value: x.days },
    { name: 'n', label: 'X', type: 'number', min: 1, value: x.n || 2 },
    { name: 'dates', label: 'Tarihler (YYYY-AA-GG, virgülle)', type: 'textarea', value: (x.dates || []).join(', ') },
    { name: 'after', label: 'Hangi görev tamamlanınca', type: 'select', value: x.after || 'trial',
      options: [['trial', 'Herhangi bir deneme'], ...[...S.routines.values()].filter(o => o.id !== r?.id).map(o => [o.id, o.title])] },
    { name: 'kind', label: 'Tür', type: 'select', options: Object.entries(KINDS), value: x.kind || 'study' },
    { name: 'priority', label: 'Öncelik', type: 'select', options: Object.entries(PRIORITY).reverse(), value: String(x.priority || 2) },
    { name: 'subjectId', label: 'Ders', type: 'select', options: subjectOptions(), value: x.subjectId || '' },
    { name: 'topicId', label: 'Konu', type: 'select', options: topicOptions(x.subjectId), value: x.topicId || '' },
    { name: 'exam', label: 'Koşul: konu ilerlemesi', type: 'select', options: [['', 'Koşulsuz'], ['TYT', 'TYT ilerlemesi'], ['AYT', 'AYT ilerlemesi']], value: x.exam || '' },
    { name: 'min', label: 'En az %', type: 'number', min: 0, value: x.min || 0 },
    { name: 'max', label: 'Şu %’nin altında (0 = sınırsız)', type: 'number', min: 0, value: x.max || 0 },
  ], async data => {
    data.priority = Number(data.priority);
    data.dates = data.dates.match(DATE_RE) || [];
    if (data.freq === 'weekdays' && !data.days.length) return toast('En az bir gün seç. Rutin kaydedilmedi.');
    if (data.freq === 'dates' && !data.dates.length) return toast('Geçerli tarih yok (YYYY-AA-GG). Rutin kaydedilmedi.');
    const id = r?.id || L.uid();
    // custom: deneme takvimi yenilenirken elle değiştirilen rutin korunur.
    await DB.put('routines', { ...(r && S.routines.get(id)), ...data, id, until: '', custom: true });
    if (r) await clearFuture(id);
  }, { onChange: (target, f, opts) => {
    if (target.name === 'subjectId') f.elements.topicId.innerHTML = opts(topicOptions(target.value), '');
    toggle(f);
  } });
  // Yalnız seçilen sıklığın alanlarını göster.
  const toggle = f => {
    const freq = f.elements.freq.value, exam = f.elements.exam.value;
    const show = { days: freq === 'weekdays', n: ['every', 'perWeek', 'perMonth'].includes(freq), dates: freq === 'dates', after: freq === 'after', min: exam, max: exam };
    for (const [name, on] of Object.entries(show)) f.querySelector(`[data-field="${name}"]`).hidden = !on;
  };
  toggle(el);
}

const EXAMPLES = () => [
  { title: 'Paragraf çözme', freq: 'daily', est: 30 },
  { title: 'Problem çözme', freq: 'daily', est: 30 },
  { title: 'Yanlışları inceleme', freq: 'daily', est: 20 },
  { title: 'Haftalık genel tekrar', freq: 'weekdays', days: [0], est: 90 },
  { title: 'Ara tekrar', freq: 'weekdays', days: [4], est: 45 },
  { title: 'TYT denemesi', freq: 'perWeek', n: 2, est: 165, kind: 'trial', exam: 'TYT', min: 40, max: 75 },
  { title: 'TYT denemesi (yoğun)', freq: 'perWeek', n: 3, est: 165, kind: 'trial', exam: 'TYT', min: 75 },
  { title: 'AYT denemesi', freq: 'perWeek', n: 1, est: 180, kind: 'trial', exam: 'AYT', min: 40 },
  { title: 'Deneme analizi', freq: 'after', after: 'trial', est: 45, kind: 'analysis' },
].map(r => ({ ...r, id: L.uid(), start: today(), priority: 2 }));

Pages.routines = () => {
  const pct = { TYT: examProgress('TYT'), AYT: examProgress('AYT') };
  const list = [...S.routines.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const rows = list.map(r => {
    const past = tasks().filter(t => t.routineId === r.id && !t.archived && (t.date <= today() || t.status === 'done'));
    const due = past.filter(t => t.date < today() || t.status === 'done');
    const done = due.filter(t => t.status === 'done').length;
    const waiting = r.exam && !(pct[r.exam] >= (r.min || 0) && pct[r.exam] < (r.max || 101));
    return `<section><div class="row"><b class="grow">${esc(r.title)}</b>
      ${r.paused ? '<span class="badge warnbg">durduruldu</span>' : waiting ? '<span class="badge">koşul bekliyor</span>' : ''}
      <button class="small" data-act="editRoutine" data-id="${esc(r.id)}">Düzenle</button>
      <button class="small" data-act="pauseRoutine" data-id="${esc(r.id)}">${r.paused ? 'Devam ettir' : 'Durdur'}</button>
      <button class="small" data-act="deleteRoutine" data-id="${esc(r.id)}">Kaldır</button></div>
      <div class="muted small">${esc(describe(r))}</div>
      <div class="small">${due.length ? `Devamlılık %${Math.round(100 * done / due.length)} (${done}/${due.length}) ` : '<span class="muted">Henüz geçmiş yok</span> '}
      ${past.slice(-14).map(t => `<span title="${fmtDate(t.date)}: ${STATUS[t.status]}" class="hist ${t.status}">${t.status === 'done' ? '●' : '○'}</span>`).join('')}</div></section>`;
  }).join('');
  return `<div class="row"><button class="primary" data-act="newRoutine">+ Rutin</button>
    <span class="muted">İlerleme: TYT %${pct.TYT} · AYT %${pct.AYT} (“Öğrenildi” veya “Tekrar gerekli” konular). Görevler 14 gün, denemeler sınava kadar ileriye üretilir.</span></div>
    <button class="small" data-act="trialRoutines">Deneme takvimini varsayılana döndür</button>
    ${quickInput('routine', 'her gün tekrarlanacak rutin')}
    ${rows || '<section><p class="muted">Rutin yok.</p><button data-act="exampleRoutines">Örnek rutinleri ekle</button></section>'}`;
};

function planForm() {
  form('Otomatik planla', [
    { name: 'preset', label: 'Konular ne zaman bitsin?', type: 'select', value: '', options: [['', 'Aşağıdaki tarih'],
      ...[['2027-01-31', 'Ocak sonu'], ['2027-02-15', 'Şubat ortası'], ['2027-03-15', 'Mart ortası'], ['2027-04-15', 'Nisan ortası'], ['2027-05-15', 'Mayıs ortası']].filter(([d]) => d > today())] },
    { name: 'examDate', label: 'Konuların biteceği tarih', type: 'date', value: examDate(), required: true },
  ], async data => {
    data = { examDate: data.preset || data.examDate };
    if (data.examDate <= today()) return toast('Tarih bugünden sonra olmalı.');
    await saveSettings(data);
    preview(data.examDate);
  }, {
    ok: 'Önizle',
    note: 'Kalan konular bu tarihe kadar günlere dağıtılır (perşembe ve pazar tekrar): önce TYT ağırlıklı, sonra AYT. Deneme takvimi de buna göre yenilenir. Elle değiştirdiğin, kilitlediğin ve tamamladığın görevlere dokunulmaz.',
    html: `<details><summary>Ders öncelikleri</summary><p class="muted small">Değişiklik hemen kaydedilir.</p><div class="fields">${subjects().filter(s => s.active && !s.archived).map(s =>
      `<label><span>${esc(subjectLabel(s))}</span><select data-priority="${esc(s.id)}">${Object.entries(PRIORITY).reverse().map(([v, l]) => `<option value="${v}" ${(s.priority || 2) == v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`).join('')}</div></details>`,
  }).addEventListener('change', e => {
    const id = e.target.dataset.priority;
    if (id) saveEdit(id, { priority: Number(e.target.value) });
  });
}

function preview(end) {
  const result = L.plan({ subjects: subjects(), topics: topics(), tasks: [...S.tasks.values()], start: today(), end });
  const added = result.changes.filter(c => !c.from).length;
  form('Plan önizlemesi', [], async () => {
    await DB.write([...result.del.map(id => ['tasks', 'delete', id]), ...result.put.map(t => ['tasks', 'put', t])]);
    await DB.syncTrials();
    toast(`Plan uygulandı: ${result.put.length} konu.`);
  }, {
    ok: 'Uygula',
    html: `<p>Bir günde en çok ${Math.max(0, ...Object.values(result.put.reduce((a, t) => (a[t.date] = (a[t.date] || 0) + 1, a), {})))} konu. ${result.put.length} konu ${result.days} güne dağıtılacak: ${added} yeni, ${result.changes.length - added} günü değişen, ${result.del.length} kaldırılacak.</p>
      ${result.changes.length ? `<div class="scroll small note">${result.changes.map(c => esc(`${c.from ? fmtDate(c.from) + ' → ' : 'yeni → '}${fmtDate(c.to)}  ${c.title}`)).join('\n')}</div>` : ''}`,
  });
}

Object.assign(Actions, {
  autoPlan: () => planForm(),
  trialRoutines: () => confirm('Deneme rutinleri varsayılan takvime döndürülsün mü? Onlarda yaptığın değişiklikler silinir.') && DB.syncTrials(true),
  newRoutine: () => routineForm(),
  editRoutine: d => routineForm(S.routines.get(d.id)),
  exampleRoutines: () => DB.put('routines', ...EXAMPLES()),
  pauseRoutine: async d => {
    const r = S.routines.get(d.id);
    if (!r.paused) await clearFuture(r.id);
    await DB.put('routines', { ...r, paused: !r.paused, until: '' });
  },
  deleteRoutine: async d => {
    if (!confirm('Rutin kaldırılsın mı? Geçmiş görevler ve istatistikler kalır; dokunulmamış gelecek görevler silinir.')) return;
    await clearFuture(d.id);
    await DB.del('routines', d.id);
    // Silinen deneme rutini plan yenilenince geri gelmesin.
    if (L.TRIAL_IDS.includes(d.id)) await DB.put('meta', { id: 'trials-removed', ids: [...(S.meta.get('trials-removed')?.ids || []), d.id] });
  },
});
