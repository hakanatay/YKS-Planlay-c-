const STATUS = { todo: 'Yapılacak', doing: 'Devam ediyor', done: 'Tamamlandı', postponed: 'Ertelendi', skipped: 'Atlandı' };
const PRIORITY = { 3: 'Yüksek', 2: 'Normal', 1: 'Düşük' };
const EVENT_TYPES = { exam: 'Sınav', trial: 'Deneme', deadline: 'Başvuru / sonuç', goal: 'Hedef', personal: 'Kişisel' };
const nextOrder = () => Date.now();
const KINDS = { study: 'Konu çalışması', practice: 'Soru çözümü', trial: 'Deneme', analysis: 'Analiz', review: 'Zayıf konu tekrarı' };

// Haftalık görev her zaman pazartesi–pazar aralığını kaplar.
const saveTask = (t, patch) => {
  const next = { ...t, ...patch, manual: true };
  return DB.put('tasks', next.weekly ? { ...next, ...L.weekOf(next.date) } : next);
};
function moveTask(t, date) {
  const status = t.status === 'done' ? 'done' : date > t.date ? 'postponed' : 'todo';
  return saveTask(t, { date, endDate: '', status }).then(() => askMerge(t.id));
}

// Ertelenen rutin görevi hedef günün normal tekrarıyla çakışırsa sorar. Rutin tanımı değişmez.
function askMerge(id) {
  const t = S.tasks.get(id), r = t && S.routines.get(t.routineId);
  const hit = r && L.collision(t, r, [...S.tasks.values()]);
  if (!hit) return false;
  form('Aynı güne iki tekrar', [], async () => {
    await DB.put('routines', { ...S.routines.get(r.id), skip: [...(r.skip || []), t.date] });
    if (hit.other) await DB.del('tasks', hit.other.id);
    await DB.put('tasks', { ...S.tasks.get(id), est: (+t.est || 0) + (+hit.est || 0), manual: true });
  }, { note: `“${r.title}” rutininin ${fmtDate(t.date)} için normal tekrarı da var. Birleştirirsen süreler toplanır.`, ok: 'Birleştir', cancel: 'Ayrı tut' });
  return true;
}

function taskForm(task, defaults = {}) {
  const t = task || { title: '', date: today(), est: 60, priority: 2, status: 'todo', ...defaults };
  form(task ? 'Görevi düzenle' : 'Yeni görev', [
    { name: 'title', label: 'Başlık', value: t.title, required: true, list: suggestions_() },
    { name: 'desc', label: 'Açıklama', type: 'textarea', value: t.desc },
    { name: 'weekly', label: 'Haftalık görev (hafta içinde herhangi bir gün)', type: 'checkbox', value: t.weekly },
    { name: 'subjectId', label: 'Ders', type: 'select', options: subjectOptions(), value: t.subjectId || '' },
    { name: 'topicId', label: 'Konu', type: 'select', options: topicOptions(t.subjectId), value: t.topicId || '' },
    { name: 'date', label: 'Başlangıç tarihi', type: 'date', value: t.date, required: true },
    { name: 'endDate', label: 'Bitiş tarihi (isteğe bağlı)', type: 'date', value: t.endDate },
    { name: 'est', label: 'Tahmini süre (dk)', type: 'number', min: 0, value: t.est },
    { name: 'actual', label: 'Gerçek süre (dk)', type: 'number', min: 0, value: t.actual || 0 },
    { name: 'priority', label: 'Öncelik', type: 'select', options: Object.entries(PRIORITY).reverse(), value: String(t.priority) },
    { name: 'kind', label: 'Tür', type: 'select', options: Object.entries(KINDS), value: t.kind || 'study' },
    { name: 'status', label: 'Durum', type: 'select', options: Object.entries(STATUS), value: t.status },
    { name: 'tags', label: 'Etiketler (virgülle)', value: (t.tags || []).join(', ') },
    { name: 'locked', label: 'Otomatik planlamaya kilitle', type: 'checkbox', value: t.locked },
    { name: 'notes', label: 'Notlar', type: 'textarea', value: t.notes },
  ], async data => {
    data.priority = Number(data.priority);
    if (!data.weekly && t.weekly && data.endDate === t.endDate) data.endDate = '';
    data.tags = tagsIn(data.tags);
    if (data.endDate && data.endDate < data.date) data.endDate = data.date;
    data.doneAt = data.status === 'done' ? t.doneAt || today() : null;
    const id = task?.id || L.uid();
    await saveTask(task ? S.tasks.get(id) : { id, order: nextOrder() }, data);
    if (task && data.date !== task.date) askMerge(id);
  }, {
    onChange: (target, el, opts) => {
      if (target.name === 'subjectId') el.elements.topicId.innerHTML = opts(topicOptions(target.value), '');
      const picked = target.name === 'title' && topicByLabel(target.value);
      if (picked) {
        el.elements.subjectId.value = picked.subjectId;
        el.elements.topicId.innerHTML = opts(topicOptions(picked.subjectId), picked.id);
      }
    },
  });
}

function eventForm(event, defaults = {}) {
  const e = event || { title: '', date: today(), type: 'exam', ...defaults };
  form(event ? 'Etkinliği düzenle' : 'Yeni etkinlik / önemli tarih', [
    { name: 'title', label: 'Başlık', value: e.title, required: true },
    { name: 'type', label: 'Tür', type: 'select', options: Object.entries(EVENT_TYPES), value: e.type },
    { name: 'date', label: 'Tarih', type: 'date', value: e.date, required: true },
    { name: 'desc', label: 'Açıklama', type: 'textarea', value: e.desc },
  ], data => DB.put('events', { ...(event || { id: L.uid() }), ...data }));
}

function taskRow(t, { date = true } = {}) {
  const s = subject(t.subjectId);
  const late = L.open(t) && (t.endDate || t.date) < today();
  return `<div class="task ${t.status}" style="--c:${subjectColor(s)}">
    <input type="checkbox" data-act="toggleTask" data-id="${esc(t.id)}" ${t.status === 'done' ? 'checked' : ''} aria-label="Tamamlandı">
    <button class="link grow label" data-act="openTask" data-id="${esc(t.id)}" title="${esc(t.title)}">${taskLabel(t)}</button>
    <span class="muted small">${t.priority === 3 ? '<b class="warn">!</b> ' : ''}${t.status === 'todo' || t.status === 'done' ? '' : STATUS[t.status] + ' · '}${date ? `<span class="${late ? 'warn' : ''}">${t.weekly ? 'hafta ' : ''}${fmtDate(t.date)}</span>` : ''}</span>
    ${L.open(t) ? `<button class="small" data-act="${t.weekly ? 'nextWeek' : 'tomorrow'}" data-id="${esc(t.id)}" title="${t.weekly ? 'Sonraki haftaya' : 'Yarına taşı'}" aria-label="${t.weekly ? 'Sonraki haftaya' : 'Yarına taşı'}">→</button>` : ''}
    <button class="small" data-act="moveMode" data-id="${esc(t.id)}" aria-label="Takvimde taşı" title="Takvimde taşı">⇄</button>
    <button class="small" data-act="openTask" data-id="${esc(t.id)}" aria-label="Hızlı işlemler">⋯</button>${delButton('deleteTask', t.id)}
  </div>`;
}
const taskList = (list, opts, empty = 'Görev yok.') => list.length ? list.map(t => taskRow(t, opts)).join('') : `<p class="muted">${empty}</p>`;

function taskPanel(id) {
  openPanel(() => {
    const t = S.tasks.get(id);
    if (!t) return '';
    const s = subject(t.subjectId), tp = topic(t.topicId);
    const btn = (act, label) => `<button data-act="${act}" data-id="${esc(t.id)}">${label}</button>`;
    return `<h2>${esc(t.title)}</h2>
      <dl><dt>Durum</dt><dd>${STATUS[t.status]}${t.archived ? ' (arşivde)' : ''}</dd><dt>Tarih</dt><dd>${fmtDate(t.date)}${t.endDate && t.endDate !== t.date ? ' – ' + fmtDate(t.endDate) : ''}</dd>
      <dt>Süre</dt><dd>${fmtMin(t.est)} tahmini · ${fmtMin(t.actual)} gerçek</dd><dt>Öncelik</dt><dd>${PRIORITY[t.priority]}</dd>
      <dt>Ders</dt><dd>${esc(subjectLabel(s)) || '—'}</dd><dt>Konu</dt><dd>${tp ? `<button class="link" data-act="openTopic" data-id="${esc(tp.id)}">${esc(tp.name)}</button>` : '—'}</dd>
      <dt>Etiketler</dt><dd>${esc((t.tags || []).join(', ')) || '—'}</dd><dt>Tür</dt><dd>${KINDS[t.kind || 'study']}${t.routineId ? ' · rutin' : ''}${t.auto ? ' · otomatik plan' : ''}${t.locked ? ' · kilitli' : ''}</dd></dl>
      ${t.desc ? `<p>${esc(t.desc)}</p>` : ''}${t.notes ? `<p class="note">${esc(t.notes)}</p>` : ''}
      ${resourceSection('taskId', t.id, { topicId: t.topicId })}
      <h3>Hızlı işlemler</h3><div class="actions">
      ${btn('toggleTask', t.status === 'done' ? 'Tamamlanmadı yap' : 'Tamamlandı')}${t.weekly ? '' : btn('tomorrow', 'Yarına taşı')}${btn('nextWeek', 'Haftaya taşı')}
      ${btn('pickDate', 'Tarih seç')}${btn('copyTask', 'Kopyala')}${btn('splitTask', 'Böl')}${btn('duration', 'Süreyi değiştir')}
      ${btn('skipTask', 'Bugünlük atla')}${btn('archiveTask', t.archived ? 'Arşivden çıkar' : 'Arşivle')}${btn('editTask', 'Düzenle')}${btn('deleteTask', 'Sil')}</div>`;
  });
}

const getTask = d => S.tasks.get(d.id);
Object.assign(Actions, {
  newTask: d => taskForm(null, { date: d.date || today(), subjectId: d.subject, topicId: d.topic, title: d.title || '' }),
  newEvent: d => eventForm(null, { date: d.date || today() }),
  editEvent: d => eventForm(S.events.get(d.id)),
  deleteEvent: async d => {
    const e = S.events.get(d.id);
    await DB.del('events', d.id);
    toast('Etkinlik silindi.', () => DB.put('events', e));
  },
  openTask: d => taskPanel(d.id),
  editTask: d => taskForm(getTask(d)),
  toggleTask: d => {
    const t = getTask(d), done = t.status !== 'done';
    if (done && t.kind === 'practice') toast('Oturmayan konu var mı?', () => weakForm(t.subjectId), 'Ekle');
    return saveTask(t, { status: done ? 'done' : 'todo', doneAt: done ? today() : null });
  },
  // "Yarına" = yarın ya da görev daha ileri tarihliyse kendi gününden bir sonrası.
  tomorrow: d => {
    const t = getTask(d), date = L.addDays(t.date > today() ? t.date : today(), 1);
    return moveTask(t, date).then(asked => asked || toast(`${fmtDate(date)} gününe taşındı.`, () => DB.put('tasks', t)));
  },
  nextWeek: d => moveTask(getTask(d), L.addDays(getTask(d).date, 7)),
  pickDate: d => {
    const t = getTask(d);
    form('Tarih seç', [{ name: 'date', label: 'Yeni tarih', type: 'date', value: t.date, required: true }], v => moveTask(t, v.date));
  },
  copyTask: async d => {
    const t = getTask(d);
    await DB.put('tasks', { ...t, id: L.uid(), title: t.title + ' (kopya)', status: 'todo', actual: 0, doneAt: null, sample: false, auto: false, practiced: false, routineId: null, routineDate: null, createdAt: null, order: nextOrder() });
    toast('Görev kopyalandı.');
  },
  splitTask: d => {
    const t = getTask(d);
    if (!(t.est >= 2)) return toast('Bölmek için süre en az 2 dk olmalı.');
    form('Görevi böl', [{ name: 'first', label: `İlk parçanın süresi (toplam ${t.est} dk)`, type: 'number', min: 1, value: Math.floor(t.est / 2) }], async v => {
      const parts = L.splitTask(t, v.first);
      if (!parts) return toast('Süre 0 ile toplam süre arasında olmalı.');
      await DB.put('tasks', parts[0], { ...parts[1], createdAt: null, order: nextOrder() });
      for (const r of resources().filter(r => r.taskIds?.includes(t.id))) await DB.put('resources', { ...r, taskIds: [...r.taskIds, parts[1].id] });
    });
  },
  duration: d => {
    const t = getTask(d);
    form('Süreyi değiştir', [{ name: 'est', label: 'Tahmini süre (dk)', type: 'number', min: 0, value: t.est },
      { name: 'actual', label: 'Gerçek süre (dk)', type: 'number', min: 0, value: t.actual || 0 }], v => saveTask(t, v));
  },
  skipTask: d => saveTask(getTask(d), { status: 'skipped' }),
  archiveTask: d => saveTask(getTask(d), { archived: !getTask(d).archived }),
  deleteTask: async d => {
    const t = getTask(d);
    await DB.del('tasks', t.id); // silinen görevin paneli render sırasında kendiliğinden kapanır
    toast('Görev silindi.', () => DB.put('tasks', t));
  },
});

UI.taskFilter = { status: 'open', subject: '' };
Actions.taskFilter = (d, el) => { UI.taskFilter[d.key] = el.value; UI.limit = 100; };
Actions.moreTasks = () => { UI.limit += 100; };
UI.limit = 100;

Pages.tasks = () => {
  const f = UI.taskFilter;
  const match = {
    open: L.open, late: t => L.open(t) && (t.endDate || t.date) < today(), done: t => !t.archived && t.status === 'done',
    skipped: t => !t.archived && t.status === 'skipped', archived: t => t.archived, all: t => !t.archived,
  }[f.status];
  const list = filtered(tasks().filter(match));
  const sel = (key, options) => `<select data-act="taskFilter" data-key="${key}">${options.map(([v, l]) => `<option value="${esc(v)}" ${f[key] === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  return `<div class="row">${sel('status', [['open', 'Açık'], ['late', 'Gecikmiş'], ['done', 'Tamamlanan'], ['skipped', 'Atlanan'], ['archived', 'Arşiv'], ['all', 'Tümü']])}
    <span class="muted">${list.length} görev</span></div>${filterBar()}
    <section>${quickInput('task', 'bugüne görev')}${taskList(list.slice(0, UI.limit))}${list.length > UI.limit ? '<button data-act="moreTasks">Daha fazla göster</button>' : ''}</section>`;
};
