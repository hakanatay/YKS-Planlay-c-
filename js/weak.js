// Oturmayan (zayıf) konular, dokunarak taşıma ve ortak filtre çubuğu.
const weakTopics = () => topics().filter(t => t.weak && !t.archived);
const weakTitle = t => `${subjectLabel(subject(t.subjectId))}: ${t.name} – tekrar`;
const weakChip = t => `<button class="chip label" draggable="true" data-weak="${esc(t.id)}" data-act="openTopic" data-id="${esc(t.id)}" style="--c:${subjectColor(subject(t.subjectId))}">${subjectTag(subject(t.subjectId))}<span>${esc(t.name)}</span></button>`;

const addWeakTask = (topicId, date, weekly) => {
  const t = topic(topicId);
  return saveTask({ id: L.uid(), title: weakTitle(t), subjectId: t.subjectId, topicId, kind: 'review', date, weekly, est: 0, actual: 0, priority: 2, status: 'todo', tags: [], order: nextOrder() }, {});
};

// Soru çözümünden sonra: oturmayan konuları işaretle.
function weakForm(subjectId) {
  const list = topics().filter(t => !t.archived && subject(t.subjectId)?.active && (!subjectId || t.subjectId === subjectId));
  form('Oturmayan konular', [
    { name: 'ids', label: 'Tam oturmadığını düşündüklerin', type: 'checklist', options: list.map(t => [t.id, `${subjectLabel(subject(t.subjectId))} – ${t.name}`]), value: [] },
    { name: 'note', label: 'Not (neyi karıştırdın?)', type: 'textarea' },
  ], async ({ ids, note }) => {
    for (const id of ids) await saveEdit(id, { weak: { note: note || topic(id).weak?.note || '', date: today() } });
  });
}

Pages.weak = () => {
  const list = weakTopics().sort((a, b) => b.weak.date.localeCompare(a.weak.date));
  const active = subjects().filter(s => s.active && !s.archived);
  const pick = UI.weakSubject || active[0]?.id;
  return `<div class="row"><select data-act="weakSubject" aria-label="Ders">${active.map(s => `<option value="${esc(s.id)}" ${s.id === pick ? 'selected' : ''}>${esc(subjectLabel(s))}</option>`).join('')}</select>
    <button class="primary" data-act="addWeak" data-subject="${esc(pick)}">+ Oturmayan konu ekle</button></div>
    <p class="muted small">Tarih seçince takvime o güne eklenir. Takvimde bu konuları sürükleyip istediğin güne de bırakabilirsin.</p>
    ${list.map(t => `<div class="task" style="--c:${subjectColor(subject(t.subjectId))}">
      <button class="link grow label" data-act="openTopic" data-id="${esc(t.id)}">${subjectTag(subject(t.subjectId))}<span>${esc(t.name)}</span></button>
      <input data-act="weakNote" data-id="${esc(t.id)}" value="${esc(t.weak.note)}" placeholder="Not" aria-label="Not">
      <input type="date" data-act="weakDate" data-id="${esc(t.id)}" aria-label="Takvime ekle">
      <button class="small" data-act="toggleWeak" data-id="${esc(t.id)}">Oturdu</button></div>`).join('') || '<p class="muted">Henüz yok. Bir soru çözümünü işaretleyince çıkan “Ekle” düğmesiyle ya da buradan ekle.</p>'}`;
};

UI.filter = { exam: '', subject: '', kind: '', done: '', q: '' };
const filtered = list => list.filter(t => L.matches(t, UI.filter, subject(t.subjectId)));
function filterBar() {
  const f = UI.filter;
  const sel = (key, options) => `<select data-act="filter" data-key="${key}" class="${f[key] ? 'on' : ''}">${options.map(([v, l]) => `<option value="${esc(v)}" ${f[key] === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  return `<div class="row filters">${sel('exam', [['', 'TYT + AYT'], ['TYT', 'Yalnız TYT'], ['AYT', 'Yalnız AYT']])}
    ${sel('subject', [['', 'Tüm dersler'], ...subjectOptions().slice(1)])}${sel('kind', [['', 'Tüm türler'], ...Object.entries(KINDS)])}
    ${sel('done', [['', 'Yapılan + yapılmayan'], ['open', 'Yapılmayan'], ['done', 'Yapılan']])}
    <input data-act="filter" data-key="q" value="${esc(f.q)}" placeholder="Ara (Enter)" aria-label="Görevlerde ara">
    ${Object.values(f).some(Boolean) ? '<button class="small" data-act="clearFilter">Filtreyi temizle</button>' : ''}</div>`;
}

// ⇄ ile taşıma: görevi seç, sonra güne (ya da haftalık alana) dokun. Telefonda sürükle-bırak yerine geçer.
const movingName = () => S.tasks.get(UI.moving)?.title || (UI.moving?.startsWith('topic:') && topic(UI.moving.slice(6))?.name);
const moveBanner = () => movingName() ? `<div class="banner">Taşınıyor: <b>${esc(movingName())}</b> — bir güne ya da haftalık alana dokun. <button class="small" data-act="cancelMove">Vazgeç</button></div>` : '';
document.addEventListener('click', async e => {
  const target = e.target.closest('[data-drop]');
  if (!UI.moving || !target) return;
  e.preventDefault();
  e.stopPropagation();
  const t = S.tasks.get(UI.moving), topicId = UI.moving.startsWith('topic:') && UI.moving.slice(6);
  UI.moving = null;
  if (topicId) await placeTopic(topicId, target.dataset.drop, 'week' in target.dataset);
  if (t) await placeTask(t, target.dataset.drop, 'week' in target.dataset);
  await refresh();
}, true);

async function placeTask(t, date, toWeek) {
  if (toWeek) return saveTask(t, { weekly: true, date });
  if (t.weekly) return saveTask(t, { weekly: false, date, endDate: '' });
  return moveTask(t, date);
}

Object.assign(Actions, {
  addWeak: d => weakForm(d.subject),
  weakSubject: (d, el) => { UI.weakSubject = el.value; },
  toggleWeak: d => saveEdit(d.id, { weak: topic(d.id).weak ? null : { note: '', date: today() } }),
  weakNote: (d, el) => saveEdit(d.id, { weak: { ...topic(d.id).weak, note: el.value } }),
  weakDate: async (d, el) => {
    if (!el.value) return;
    await addWeakTask(d.id, el.value, false);
    toast(`${fmtDate(el.value)} gününe eklendi.`);
  },
  filter: (d, el) => { UI.filter[d.key] = el.value; },
  clearFilter: () => { for (const k in UI.filter) UI.filter[k] = ''; },
  moveMode: d => { UI.moving = d.id; closePanel(); if (UI.page !== 'calendar') location.hash = 'calendar'; },
  cancelMove: () => { UI.moving = null; },
});
