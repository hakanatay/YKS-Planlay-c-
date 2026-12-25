UI.cal = { view: 'week', date: L.iso(new Date()) };
const VIEWS = { day: 'Gün', week: 'Hafta', month: 'Ay', term: '16 Hafta', all: 'Sınava kadar' };

const onDay = (list, d) => list.filter(t => !t.archived && !t.weekly && t.date <= d && (t.endDate || t.date) >= d);
const inWeek = (list, d) => list.filter(t => !t.archived && t.weekly && t.date === L.weekStart(d));
// Haftanın bütün konu işleri: haftalık görevler ve o haftanın günlerine dağıtılan konu görevleri.
const weekTopics = (list, d) => list.filter(t => !t.archived && (t.weekly || (t.topicId && !t.routineId)) && L.weekStart(t.date) === L.weekStart(d));
const doneOf = list => { const l = list.filter(L.counted); return `${l.filter(t => t.status === 'done').length}/${l.length}`; };
// Haftanın konu ve soru çözümü listesi (ay ve hafta görünümünde gün kutularının üstünde).
const weekBlock = (all, d) => `<div class="weekblock" data-drop="${L.weekStart(d)}" data-week><b class="small">Haftalık · ${doneOf(inWeek(all, d))}</b>${inWeek(all, d).map(chip).join('')}${quickInput('weekly', 'haftalık görev', { date: L.weekStart(d) })}</div>`;

function chip(t) {
  return `<span class="chip ${t.status}" draggable="true" data-task="${esc(t.id)}" style="--c:${subjectColor(subject(t.subjectId))}">
    <input type="checkbox" data-act="toggleTask" data-id="${esc(t.id)}" ${t.status === 'done' ? 'checked' : ''} aria-label="Tamamlandı">
    <button class="name label" data-act="openTask" data-id="${esc(t.id)}" title="${esc(t.title)}">${taskLabel(t)}</button><button class="x mv" data-act="moveMode" data-id="${esc(t.id)}" aria-label="Taşı" title="Taşı">⇄</button>${delButton('deleteTask', t.id)}</span>`;
}
const reviewChip = t => `<button class="chip review-chip" draggable="true" data-review="${esc(t.id)}" data-act="openTopic" data-id="${esc(t.id)}" style="--c:${subjectColor(subject(t.subjectId))}">↻ ${esc(t.name)}</button>`;
const eventChip = e => `<span class="chip event" draggable="true" data-event="${esc(e.id)}"><button class="name" data-act="editEvent" data-id="${esc(e.id)}">★ ${esc(e.title)}</button>${delButton('deleteEvent', e.id)}</span>`;

function cell(d, all, ev, { faded, compact } = {}) {
  const list = onDay(all, d);
  return `<div class="cell ${faded ? 'faded' : ''} ${d === today() ? 'today' : ''}" data-drop="${d}">
    <button class="link small" data-act="calDay" data-date="${d}">${L.parse(d).getDate()}${compact ? '' : ' ' + fmtDate(d, { weekday: 'short' })}</button>
    ${ev.filter(e => e.date === d).map(eventChip).join('')}
    ${compact ? (list.length ? `<span class="small muted">${list.length} görev</span>` : '') : list.map(chip).join('')}
    ${compact ? (reviewsOn(d).length ? `<span class="small muted">↻ ${reviewsOn(d).length}</span>` : '') : reviewsOn(d).map(reviewChip).join('')}${compact ? '' : quickInput('task', 'görev', { date: d })}</div>`;
}

function dayDetail(d) {
  const list = filtered(onDay(tasks(), d)), ev = events().filter(e => e.date === d);
  const note = S.meta.get('day-' + d)?.text;
  const week = filtered(inWeek(tasks(), d));
  return `${ev.map(e => `<div class="leaf">★ <button class="link" data-act="editEvent" data-id="${esc(e.id)}">${esc(e.title)}</button> <span class="muted small">${EVENT_TYPES[e.type]}</span>
      ${delButton('deleteEvent', e.id)}
      <button class="small" data-act="newResource" data-event="${esc(e.id)}">+ Kaynak</button>
      <button class="small" data-act="linkResource" data-key="eventId" data-id="${esc(e.id)}">Kaynak bağla</button></div>${resourcesFor({ eventId: e.id }).map(resourceRow).join('')}`).join('')}
    <h3>Günlük</h3>${taskList(list, { date: false })}${quickInput('task', 'günlük görev', { date: d })}
    <h3>Bu haftanın konuları ve soru çözümü (${doneOf(week)})</h3>${taskList(week, { date: false })}${quickInput('weekly', 'haftalık görev', { date: d })}
    ${reviewsOn(d).length ? `<h3>Konu tekrarları</h3>${reviewsOn(d).map(reviewChip).join(' ')}` : ''}
    <label><span>Günün notu</span><textarea rows="3" data-act="dayNote" data-date="${d}">${esc(note)}</textarea></label>
    ${quickInput('event', 'etkinlik', { date: d })}`;
}

const days = (from, n) => Array.from({ length: n }, (_, i) => L.addDays(from, i));
const addMonths = (date, n) => { const x = L.parse(date.slice(0, 7) + '-01'); x.setMonth(x.getMonth() + n); return L.iso(x); };

// Görünümün i. parçası: i = 0 seçili gün/hafta/ay, sonrakiler aşağı kaydırdıkça eklenir.
function calBlock(i) {
  const { view: v, date } = UI.cal;
  const all = filtered(tasks()), ev = events();
  if (v === 'day') {
    const d = L.addDays(date, i);
    return `<h2>${fmtDate(d, { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' })}</h2><section>${dayDetail(d)}</section>`;
  }
  if (v === 'week') {
    const start = L.addDays(L.weekStart(date), 7 * i);
    return `<h2>${fmtDate(start)} – ${fmtDate(L.addDays(start, 6))}</h2>${weekBlock(all, start)}<div class="grid week">${days(start, 7).map(d => cell(d, all, ev)).join('')}</div>`;
  }
  if (v === 'month') {
    const first = addMonths(date, i), month = first.slice(0, 7), start = L.weekStart(first);
    const weeks = days(start, 42).filter((d, k, a) => a[k - k % 7].slice(0, 7) <= month);
    return `<h2>${fmtDate(first, { month: 'long', year: 'numeric' })}</h2><div class="grid month">${['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map(x => `<b class="small">${x}</b>`).join('')}
      ${weeks.map((d, k) => (k % 7 ? '' : weekBlock(all, d)) + cell(d, all, ev, { faded: d.slice(0, 7) !== month })).join('')}</div>`;
  }
  const start = L.addDays(L.weekStart(date), 112 * i);
  return `<h2>${fmtDate(start)} – ${fmtDate(L.addDays(start, 111), { day: 'numeric', month: 'short', year: 'numeric' })}</h2><div class="term">${days(start, 112).filter((_, k) => k % 7 === 0).map((w, k) => `<div class="grid term-week"><button class="link small" data-act="calWeek" data-date="${w}">${16 * i + k + 1}. hafta · ${doneOf(weekTopics(all, w))}</button>${days(w, 7).map(d => cell(d, all, ev, { compact: true })).join('')}</div>`).join('')}</div>`;
}

// Konunun açık plan görevi (varsa taşınır, ikinci kopya açılmaz).
const planned = id => tasks().find(t => t.topicId === id && L.open(t) && !t.archived && !t.routineId && !['practice', 'review'].includes(t.kind));
function placeTopic(id, date, weekly) {
  const t = topic(id), s = subject(t.subjectId), old = planned(id);
  if (old) return saveTask(old, { date, weekly, endDate: '', manual: true });
  return saveTask({ id: L.uid(), title: `${s.exam} ${s.name}: ${t.name}`, subjectId: s.id, topicId: id, kind: 'study', date, weekly, est: t.est || 0, actual: 0, priority: 2, status: 'todo', tags: [], order: nextOrder(), manual: true }, {});
}

function pool() {
  const options = subjectOptions().slice(1);
  if (!options.some(([id]) => id === UI.pool)) UI.pool = options[0]?.[0];
  const list = activeTopics().filter(t => t.subjectId === UI.pool && !t.parentId);
  return `<details class="pool" ${UI.poolOpen ? 'open' : ''}><summary class="small"><b>Konu havuzu</b></summary>
    <select data-act="poolSubject" aria-label="Havuz dersi">${options.map(([id, l]) => `<option value="${esc(id)}" ${id === UI.pool ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
    <div>${list.map(t => {
      const task = planned(t.id), done = ['learned', 'review'].includes(t.status) || tasks().some(x => x.topicId === t.id && x.status === 'done');
      return `<button class="chip pool-chip ${done ? 'done' : ''}" draggable="true" data-topic="${esc(t.id)}" data-act="poolMove" data-id="${esc(t.id)}" style="--c:${subjectColor(subject(t.subjectId))}">${esc(t.name)}<span class="muted">${done ? '✓' : task ? fmtDate(task.date) : 'planda yok'}</span></button>`;
    }).join('')}</div></details>`;
}

Pages.calendar = () => {
  const { view: v, date } = UI.cal;
  let body;
  if (v === 'all') {
    const end = examDate(), all = filtered(tasks()), ev = events();
    const months = [...new Set(L.range(today(), end).map(d => d.slice(0, 7)))];
    body = `<h2>Bugünden sınava: ${fmtDate(end, { day: 'numeric', month: 'long', year: 'numeric' })}</h2><section><table><tr><th>Ay</th><th>Konu / soru görevi</th><th>Tamamlanan</th><th>Etkinlikler</th></tr>${months.map(m => {
      const list = all.filter(t => (t.weekly || (t.topicId && !t.routineId)) && t.date.startsWith(m) && L.counted(t));
      return `<tr><td><button class="link" data-act="calMonth" data-month="${m}">${fmtDate(m + '-01', { month: 'long', year: 'numeric' })}</button></td>
        <td>${list.length}</td><td>${list.filter(t => t.status === 'done').length}</td>
        <td>${ev.filter(e => e.date.startsWith(m)).map(e => esc(e.title)).join(', ')}</td></tr>`;
    }).join('')}</table></section>`;
  } else body = Array.from({ length: (UI.cal.more || 0) + 1 }, (_, i) => calBlock(i)).join('') + '<div id="calmore"></div>';
  return `<div class="row">${Object.entries(VIEWS).map(([k, l]) => `<button class="${k === v ? 'primary' : ''}" data-act="calView" data-view="${k}">${l}</button>`).join('')}
    <span class="grow"></span><button class="primary" data-act="autoPlan">Otomatik planla</button><button data-act="calStep" data-dir="-1" aria-label="Önceki">‹</button><button data-act="calToday">Bugün</button><button data-act="calStep" data-dir="1" aria-label="Sonraki">›</button></div>
    ${filterBar()}${moveBanner()}
    ${['day', 'week', 'month'].includes(v) && weakTopics().length ? `<div class="weekblock"><b class="small">Zayıf konular (güne sürükle)</b>${weakTopics().map(weakChip).join('')}</div>` : ''}
    ${v === 'all' ? body : `<div class="calwrap"><div>${body}</div>${pool()}</div>`}`;
};

// Sayfanın sonu yaklaşınca bir sonraki parça eklenir; baştan çizim olmadığı için kaydırma yeri korunur.
const calEnd = new IntersectionObserver(([entry]) => {
  const el = entry.target;
  if (!entry.isIntersecting || !el.isConnected) return;
  UI.cal.more = (UI.cal.more || 0) + 1;
  el.insertAdjacentHTML('beforebegin', calBlock(UI.cal.more));
  calEnd.unobserve(el);
  calEnd.observe(el);
}, { rootMargin: '300px' });
new MutationObserver(() => {
  calEnd.disconnect();
  const el = document.querySelector('#calmore');
  if (el) calEnd.observe(el);
}).observe(document.querySelector('#main'), { childList: true });

Object.assign(Actions, {
  calView: d => { UI.cal.view = d.view; UI.cal.more = 0; },
  poolSubject: (d, el) => { UI.pool = el.value; },
  poolMove: d => { UI.moving = 'topic:' + d.id; },
  calMonth: d => { UI.cal = { view: 'month', date: d.month + '-01' }; },
  calWeek: d => { UI.cal = { view: 'week', date: d.date }; },
  calToday: () => { UI.cal.date = today(); UI.cal.more = 0; },
  calStep: d => {
    const { view: v, date } = UI.cal, dir = Number(d.dir);
    UI.cal.more = 0;
    if (v === 'month') UI.cal.date = addMonths(date, dir);
    else if (v !== 'all') UI.cal.date = L.addDays(date, dir * { day: 1, week: 7, term: 112 }[v]);
  },
  calDay: d => openPanel(() => `<h2>${fmtDate(d.date, { day: 'numeric', month: 'long', weekday: 'long' })}</h2>${dayDetail(d.date)}`),
  dayNote: (d, el) => DB.put('meta', { id: 'day-' + d.date, text: el.value }),
});

// Havuz kapalı gelir; açık/kapalı hali yeniden çizimde korunur.
document.addEventListener('toggle', e => { if (e.target.matches?.('details.pool')) UI.poolOpen = e.target.open; }, true);

// Sürükle-bırak.
document.addEventListener('dragstart', e => {
  const el = e.target.closest?.('[data-task], [data-event], [data-review], [data-weak], [data-topic]');
  if (el) e.dataTransfer.setData('text/plain', JSON.stringify(el.dataset.task ? ['tasks', el.dataset.task] : el.dataset.topic ? ['topic', el.dataset.topic] : el.dataset.weak ? ['weak', el.dataset.weak] : el.dataset.event ? ['events', el.dataset.event] : ['review', el.dataset.review]));
});
document.addEventListener('dragover', e => { if (e.target.closest?.('[data-drop]')) e.preventDefault(); });
document.addEventListener('drop', async e => {
  const target = e.target.closest?.('[data-drop]');
  if (!target) return;
  e.preventDefault();
  let store, id;
  try { [store, id] = JSON.parse(e.dataTransfer.getData('text/plain')); } catch { return; }
  if (store === 'topic' && topic(id)) {
    await placeTopic(id, target.dataset.drop, 'week' in target.dataset);
    return refresh();
  }
  if (store === 'weak' && topic(id)) {
    await addWeakTask(id, target.dataset.drop, 'week' in target.dataset);
    return refresh();
  }
  // Başka bir görevin üzerine bırakmak sırayı değiştirir.
  const before = store === 'tasks' && S.tasks.get(e.target.closest('[data-task]')?.dataset.task);
  const moving = store === 'tasks' && S.tasks.get(id);
  if (before && moving && before.id !== id && before.weekly === moving.weekly) {
    await saveTask(moving, { date: before.date, endDate: before.weekly ? before.endDate : '', order: before.order - 0.001 });
    return refresh();
  }
  if (store === 'review' && topic(id)) {
    await saveEdit(id, { nextReview: target.dataset.drop });
    return refresh();
  }
  const row = (store === 'tasks' || store === 'events') && S[store].get(id);
  const date = target.dataset.drop;
  // Günlük görev haftalık alana bırakılırsa haftalık olur; haftalık görev gün kutusunda o haftaya taşınır.
  if (row && store === 'tasks' && 'week' in target.dataset && !row.weekly) { await saveTask(row, { weekly: true, date }); return refresh(); }
  if (!row || row.date === date || (row.weekly && row.date === L.weekStart(date))) return;
  if (store === 'tasks') await moveTask(row, date);
  else await DB.put('events', { ...row, date });
  await refresh();
});
