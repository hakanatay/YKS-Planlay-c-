// Deneme takibi ve analizi.
const DIFFICULTY = { '': '—', easy: 'Kolay', medium: 'Orta', hard: 'Zor' };
const MISS = { wrong: 'Yanlış', blank: 'Boş' };
const REASONS = { knowledge: 'Bilgi eksikliği', attention: 'Dikkat hatası', time: 'Süre problemi', type: 'Çözülemeyen soru tipi' };
UI.trials = { exam: 'TYT', subject: '' };

const trials = () => [...S.trials.values()].sort((a, b) => b.date.localeCompare(a.date));
const num = n => Number(n.toFixed(2)).toLocaleString('tr-TR');
const trialSubjects = (exam, trial) => subjects().filter(s => s.exam === exam && ((s.active && !s.archived) || trial?.results?.[s.id]));

function trialForm(trial) {
  const x = trial || { name: '', date: today(), exam: UI.trials.exam, difficulty: '' };
  const table = exam => `<table><tr><th>Ders</th><th>Doğru</th><th>Yanlış</th><th>Boş</th></tr>${trialSubjects(exam, trial).map(s =>
    `<tr><td>${esc(s.name)}</td>${['d', 'y', 'b'].map(k => `<td><input class="count" type="number" min="0" data-r="${esc(s.id)}" data-k="${k}" value="${trial?.results?.[s.id]?.[k] ?? ''}" aria-label="${esc(s.name)} ${k}"></td>`).join('')}</tr>`).join('')}</table>`;
  const el = form(trial ? 'Denemeyi düzenle' : 'Yeni deneme sonucu', [
    { name: 'name', label: 'Deneme adı', value: x.name, required: true },
    { name: 'publisher', label: 'Yayın', value: x.publisher },
    { name: 'date', label: 'Tarih', type: 'date', value: x.date, required: true },
    ...(trial ? [] : [{ name: 'exam', label: 'Sınav', type: 'select', options: [['TYT', 'TYT'], ['AYT', 'AYT']], value: x.exam }]),
    { name: 'duration', label: 'Süre (dk)', type: 'number', min: 0, value: x.duration || (x.exam === 'TYT' ? 165 : 180) },
    { name: 'difficulty', label: 'Zorluk', type: 'select', options: Object.entries(DIFFICULTY), value: x.difficulty },
    { name: 'note', label: 'Genel not', type: 'textarea', value: x.note },
    ...(trial ? [] : [{ name: 'task', label: 'Analiz görevi oluştur', type: 'checkbox', value: true }]),
  ], async data => {
    const results = {};
    for (const input of el.querySelectorAll('[data-r]')) {
      if (input.value === '') continue;
      (results[input.dataset.r] ||= { d: 0, y: 0, b: 0 })[input.dataset.k] = Math.max(0, Math.round(Number(input.value)) || 0);
    }
    const { task, ...rest } = data;
    const id = trial?.id || L.uid();
    await DB.put('trials', { analysis: [], ...(trial && S.trials.get(id)), ...rest, id, results });
    if (task) await DB.put('tasks', { id: L.uid(), title: `${data.name} analizi`, kind: 'analysis', trialId: id, trialDate: data.date, date: today(), est: 45, actual: 0, priority: 2, status: 'todo', tags: [], order: Date.now() });
    UI.trials.exam = rest.exam || trial.exam;
    UI.trials.subject = '';
    trialPanel(id);
  }, {
    html: `<div data-results>${table(x.exam)}</div>`,
    onChange: (target, f) => { if (target.name === 'exam') f.querySelector('[data-results]').innerHTML = table(target.value); },
  });
}

function trialPanel(id) {
  openPanel(() => {
    const t = S.trials.get(id);
    if (!t) return '';
    return `<p class="muted small">${t.exam} · ${fmtDate(t.date, { day: 'numeric', month: 'long', year: 'numeric' })}${t.publisher ? ' · ' + esc(t.publisher) : ''}</p><h2>${esc(t.name)}</h2>
      <p>Toplam net: <b>${num(L.trialNet(t))}</b> · ${fmtMin(t.duration)} · zorluk: ${DIFFICULTY[t.difficulty || '']}</p>
      <table><tr><th>Ders</th><th>D</th><th>Y</th><th>B</th><th>Net</th></tr>${Object.entries(t.results).map(([sid, r]) => `<tr><td>${esc(subject(sid)?.name)}</td><td>${Number(r.d)}</td><td>${Number(r.y)}</td><td>${Number(r.b)}</td><td>${num(L.net(r))}</td></tr>`).join('')}</table>
      ${t.note ? `<p class="note">${esc(t.note)}</p>` : ''}
      <h3>Analiz</h3>${t.analysis.map((a, i) => `<div class="row"><span class="grow">${esc(topic(a.topicId)?.name)} <span class="muted small">${MISS[a.miss]} · ${REASONS[a.reason]}${a.note ? ' · ' + esc(a.note) : ''}</span></span>
        <button class="small" data-act="removeAnalysis" data-id="${esc(id)}" data-index="${i}">Sil</button></div>`).join('') || '<p class="muted">Yanlış veya boş bıraktığın konuları ekle; tekrar önerisi olarak Tekrar Merkezi’ne gider.</p>'}
      <div class="actions"><button class="primary" data-act="addAnalysis" data-id="${esc(id)}">+ Konu ekle</button><button data-act="editTrial" data-id="${esc(id)}">Düzenle</button><button data-act="deleteTrial" data-id="${esc(id)}">Sil</button></div>`;
  });
}

function analysisForm(id) {
  const trial = S.trials.get(id);
  const list = trialSubjects(trial.exam, trial);
  const first = list[0]?.id;
  form('Analize konu ekle', [
    { name: 'subjectId', label: 'Ders', type: 'select', options: list.map(s => [s.id, s.name]), value: first },
    { name: 'topicId', label: 'Konu', type: 'select', options: topicOptions(first), value: '', required: true },
    { name: 'miss', label: 'Sonuç', type: 'select', options: Object.entries(MISS), value: 'wrong' },
    { name: 'reason', label: 'Neden', type: 'select', options: Object.entries(REASONS), value: 'knowledge' },
    { name: 'note', label: 'Not / soru tipi', type: 'textarea' },
  ], async ({ subjectId, ...item }) => {
    const t = S.trials.get(id);
    await DB.put('trials', { ...t, analysis: [...t.analysis, item] });
    await saveEdit(item.topicId, { suggested: { trialId: id, reason: `${t.name}: ${MISS[item.miss].toLocaleLowerCase('tr')}, ${REASONS[item.reason].toLocaleLowerCase('tr')}` } });
    toast('Tekrar önerisi oluşturuldu.');
  }, { onChange: (target, f, opts) => { if (target.name === 'subjectId') f.elements.topicId.innerHTML = opts(topicOptions(target.value), ''); } });
}

function netChart(points) {
  if (points.length < 2) return '<p class="muted">Grafik için en az iki deneme gerekli.</p>';
  const W = 640, H = 180, P = 32;
  const values = points.map(p => p.value), min = Math.min(0, ...values), max = Math.max(1, ...values);
  const x = i => P + i * (W - 2 * P) / (points.length - 1), y = v => H - P - (v - min) / (max - min) * (H - 2 * P);
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Net gelişimi">
    <line x1="${P}" x2="${W - P}" y1="${y(0)}" y2="${y(0)}" class="axis"/>
    <polyline points="${points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')}"/>
    ${points.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.value)}" r="3"><title>${esc(p.label)}: ${num(p.value)}</title></circle>
      <text x="${x(i)}" y="${y(p.value) - 8}">${num(p.value)}</text><text x="${x(i)}" y="${H - 8}">${fmtDate(p.date)}</text>`).join('')}</svg>`;
}

Pages.trials = () => {
  const f = UI.trials;
  const list = trials().filter(t => t.exam === f.exam);
  const points = [...list].reverse().filter(t => !f.subject || t.results[f.subject]).slice(-12)
    .map(t => ({ date: t.date, label: t.name, value: f.subject ? L.net(t.results[f.subject]) : L.trialNet(t) }));
  return `<div class="row">${['TYT', 'AYT'].map(e => `<button class="${f.exam === e ? 'primary' : ''}" data-act="trialExam" data-exam="${e}">${e}</button>`).join('')}
      <select data-act="trialSubject"><option value="">Toplam net</option>${trialSubjects(f.exam).map(s => `<option value="${esc(s.id)}" ${f.subject === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select>
      <span class="grow"></span><button data-act="newTrial">+ Deneme sonucu</button></div>
    <section><h2>Net gelişimi</h2>${netChart(points)}</section>
    <section>${list.map(t => `<div class="row"><button class="link grow" data-act="openTrial" data-id="${esc(t.id)}">${esc(t.name)}</button>
      <span class="muted small">${esc(t.publisher)} · ${fmtDate(t.date)} · ${t.analysis.length} analiz kaydı</span><b>${num(L.trialNet(t))} net</b></div>`).join('') || '<p class="muted">Henüz deneme sonucu yok.</p>'}</section>`;
};

Object.assign(Actions, {
  trialExam: d => { UI.trials.exam = d.exam; UI.trials.subject = ''; },
  trialSubject: (d, el) => { UI.trials.subject = el.value; },
  newTrial: () => trialForm(),
  editTrial: d => trialForm(S.trials.get(d.id)),
  openTrial: d => trialPanel(d.id),
  addAnalysis: d => analysisForm(d.id),
  removeAnalysis: async d => {
    const t = S.trials.get(d.id), gone = t.analysis[d.index];
    const analysis = t.analysis.filter((_, i) => i !== Number(d.index));
    await DB.put('trials', { ...t, analysis });
    if (topic(gone.topicId)?.suggested?.trialId === d.id && !analysis.some(a => a.topicId === gone.topicId)) await saveEdit(gone.topicId, { suggested: null });
  },
  deleteTrial: async d => {
    if (!confirm('Deneme sonucu ve analizi silinsin mi?')) return;
    const marked = topics().filter(t => t.suggested?.trialId === d.id);
    await DB.del('trials', d.id);
    for (const t of marked) await saveEdit(t.id, { suggested: null });
    closePanel();
  },
});
