const TOPIC_STATUS = { none: 'Başlanmadı', planned: 'Planlandı', studying: 'Çalışılıyor', lectured: 'Konu anlatımı tamamlandı', practicing: 'Soru çözümü devam ediyor', learned: 'Öğrenildi', review: 'Tekrar gerekli' };
const DONE_STATUS = ['learned', 'review'];
const LOAD_NAMES = { 1: '1 · Çok kısa', 2: '2 · Normal', 3: '3 · Zor', 4: '4 · Ağır', 5: '5 · Çok ağır' };
UI.topics = { exam: 'TYT', status: '', sort: 'order', q: '', open: new Set() };

// Açıkça seçilmediyse, görev varsa "Planlandı".
const topicStatus = (t, planned) => t.status || (planned.has(t.id) ? 'planned' : 'none');
const plannedIds = () => new Set([...S.tasks.values()].filter(L.open).map(t => t.topicId));
const distOf = id => [...S.dist.values()].filter(r => r.topicIds.includes(id));
// Son 5 yılda, yalnız bu konuya ait (grup olmayan) satırlardan çıkan soru.
function recentCounts() {
  const last = Math.max(0, ...[...S.dist.values()].map(r => r.year));
  const sum = new Map();
  for (const r of S.dist.values()) {
    if (r.topicIds.length === 1 && r.year > last - 5) sum.set(r.topicIds[0], (sum.get(r.topicIds[0]) || 0) + (overlay(r.id).count ?? r.count));
  }
  return sum;
}

// Bir dersin (TYT ve AYT) bütün konu terimleri: metinde geçen her biri tıklanabilir.
function glossaryFor(t) {
  const name = subject(t.subjectId)?.name, ids = new Set(subjects().filter(s => s.name === name).map(s => s.id));
  const out = new Map();
  for (const other of topics()) if (ids.has(other.subjectId)) for (const [k, v] of L.summaryFor(other.name)?.terms || []) out.set(k, v);
  return out;
}
const termButton = (label, def) => `<button type="button" class="w" data-term="${esc(label)}" data-def="${esc(def)}">${esc(label)}</button>`;

// Konunun altında: sade özet, noktalar, harfler, çizimler, ⓘ terimler, örnek sorular ve kendi kartların.
function summaryBlock(t) {
  const s = L.summaryFor(t.name);
  // Özetten seçilen widget parçaları zaten özetin içinde; burada tekrar gösterilmez.
  const mine = cards().filter(c => !c.archived && c.source !== PICK_SOURCE && (c.topicId === t.id || (!c.topicId && c.subjectId === t.subjectId && L.CARD_TOPIC[(c.front || '').split('\n')[0]] === t.name)));
  const maps = L.knowledgeCards('').filter(c => c.image && L.CARD_TOPIC[c.front.split('\n')[0]] === t.name && !mine.some(m => m.id === c.id));
  let info = '';
  if (s) {
    const known = new Set([...s.terms, ...s.symbols].map(x => x[0]));
    const own = [...s.terms, ...L.abbrIn([s.intro, ...s.points].join(' ')).filter(x => !known.has(x[0]))];
    const glossary = new Map([...glossaryFor(t), ...own]), used = new Set();
    const rich = text => L.linkify(text, glossary, used).map(x => x.def ? termButton(x.t, x.def) : esc(x.t)).join('');
    const intro = rich(s.intro), points = s.points.map(rich);
    // Konunun metinde geçmeyen terimleri ayrıca listelenir.
    const rest = own.filter(([k]) => !used.has(k));
    info = `<p>${intro}</p><ul>${points.map(p => `<li>${p}</li>`).join('')}</ul>
      ${s.symbols.length ? `<div class="symbols"><b>Harfler ve kısaltmalar</b><dl>${s.symbols.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></div>` : ''}
      ${(L.FIGURES[t.name] || []).map(([caption, svg]) => `<figure class="fig">${svg}<figcaption class="muted small">${esc(caption)}</figcaption></figure>`).join('')}
      ${rest.length ? `<p class="small">Diğer terimler: ${rest.map(([k, v]) => termButton(k, v)).join(' · ')}</p>` : ''}
      ${L.examplesFor(t.name).map(x => `<details class="example"><summary>Örnek soru: ${esc(x.type)}</summary><p><b>Nasıl yaklaşılır:</b> ${esc(x.how)}</p><p><b>Soru:</b> ${esc(x.q)}</p>
        <details><summary>Çözümü göster</summary><ol>${x.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol></details></details>`).join('')}`;
  }
  const pills = mine.map(c => {
    const [title, ...rest] = (c.front || '').split('\n');
    return `<div class="pill"><button class="link" data-act="openCard" data-id="${esc(c.id)}">${esc(title || 'Kart')}</button>${c.image ? `<img src="${esc(c.image)}" alt="${esc(title)}">` : ''}<p>${esc([...rest, c.back || ''].join('\n').trim())}</p></div>`;
  }).join('');
  return info + maps.map(c => `<figure><img src="${esc(c.image)}" alt="${esc(c.front.split('\n')[0])}"><figcaption class="muted small">${esc(c.front.split('\n')[0])} (şematik)</figcaption></figure>`).join('') + pills;
}
// Terime tıklayınca açıklama penceresi açılır; boşluğa tıklamak, Esc ya da ✕ kapatır (popover).
document.addEventListener('click', e => {
  const el = e.target.closest?.('[data-term]');
  if (!el) return;
  const pop = document.querySelector('#pop');
  pop.querySelector('h3').textContent = el.dataset.term;
  pop.querySelector('p').textContent = el.dataset.def;
  pop.showPopover();
});

Pages.topics = () => {
  const f = UI.topics, planned = plannedIds(), recent = recentCounts(), all = topics();
  const q = f.q.toLocaleLowerCase('tr');
  const shown = t => !t.archived && (!f.status || topicStatus(t, planned) === f.status) && (!q || t.name.toLocaleLowerCase('tr').includes(q));
  const sorters = {
    order: (a, b) => a.order - b.order, name: (a, b) => a.name.localeCompare(b.name, 'tr'),
    priority: (a, b) => (b.priority || 2) - (a.priority || 2), recent: (a, b) => (recent.get(b.id) || 0) - (recent.get(a.id) || 0),
  };
  const filtering = q || f.status;

  const node = (t, mine) => {
    const kids = mine.filter(k => k.parentId === t.id).sort(sorters[f.sort]).map(k => node(k, mine)).join('');
    if (!shown(t) && !kids) return '';
    const st = topicStatus(t, planned);
    const row = `<span class="topic-row"><span class="grow">${esc(t.name)}</span>
      ${t.source === 'user' ? '<span class="badge">özel</span>' : ''}${t.flag ? `<span class="badge warnbg" title="${esc(t.flag)}">belirsiz</span>` : ''}
      ${recent.has(t.id) ? `<span class="muted small" title="Son 5 yılda çıkan soru">${recent.get(t.id)} soru</span>` : ''}
      <span class="badge s-${st}">${TOPIC_STATUS[st]}</span>${t.source === 'user' ? delButton('deleteTopic', t.id) : ''}</span>`;
    const forced = filtering && kids && !f.open.has(t.id); // eşleşen alt konu görünsün diye açılır, hatırlanmaz
    return `<details class="topic" data-id="${esc(t.id)}" ${forced ? 'data-forced open' : f.open.has(t.id) ? 'open' : ''}><summary>${row}</summary>
      <div class="indent"><div class="summary">${summaryBlock(t)}<button class="small" data-act="openTopic" data-id="${esc(t.id)}">Durum, notlar, görevler</button> <button data-act="pickFrom" data-id="${esc(t.id)}">Widget için seç</button></div>${kids}</div></details>`;
  };

  const cards = subjects().filter(s => s.exam === f.exam && s.active && !s.archived).map(s => {
    const mine = all.filter(t => t.subjectId === s.id && !isRepeat(t, all));
    const live = mine.filter(t => !t.archived);
    const roots = live.filter(t => !t.parentId || !live.some(p => p.id === t.parentId)).sort(sorters[f.sort]);
    const body = roots.map(t => node(t, live)).join('');
    if (filtering && !body) return '';
    const done = live.filter(t => DONE_STATUS.includes(t.status)).length;
    return `<details class="card subject" style="--c:${subjectColor(s)}" data-id="${esc(s.id)}" ${filtering || f.open.has(s.id) ? 'open' : ''}>
      <summary><span class="dot" style="background:${subjectColor(s)}"></span><b class="grow">${esc(s.name)}</b>
      <span class="muted small">${done}/${live.length} öğrenildi</span></summary>
      ${body || '<p class="muted">Henüz konu yok.</p>'}
      <div class="row">${quickInput('topic', 'konu', { subject: s.id })}
      <button class="small" data-act="editSubject" data-id="${esc(s.id)}">Dersi düzenle</button></div></details>`;
  }).join('');

  const sel = (key, options) => `<select data-act="topicFilter" data-key="${key}">${options.map(([v, l]) => `<option value="${v}" ${f[key] === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  return `<div class="row">
    ${['TYT', 'AYT'].map(e => `<button class="${f.exam === e ? 'primary' : ''}" data-act="exam" data-exam="${e}">${e}</button>`).join('')}
    <input data-act="topicFilter" data-key="q" value="${esc(f.q)}" placeholder="Konu ara (Enter)">
    ${sel('status', [['', 'Tüm durumlar'], ...Object.entries(TOPIC_STATUS)])}
    ${sel('sort', [['order', 'Kaynak sırası'], ['name', 'Ada göre'], ['priority', 'Önceliğe göre'], ['recent', 'Son 5 yıl soru sayısı']])}
    ${f.exam === 'AYT' ? `<label class="checkbox"><input type="checkbox" data-act="showRepeats" ${settings().showRepeats ? 'checked' : ''}> TYT tekrarlarını göster</label>` : ''}
    <span class="grow"></span><button data-act="newSubject">+ Ders</button></div>
    ${cards || '<p class="muted">Eşleşen konu yok.</p>'}`;
};

// Açık kategorileri hatırla (başta hepsi kapalı).
document.addEventListener('toggle', e => {
  const id = e.target.dataset?.id;
  if (!id || UI.page !== 'topics' || e.target.hasAttribute('data-forced')) return;
  UI.topics.open[e.target.open ? 'add' : 'delete'](id);
}, true);

function subjectForm(s) {
  form(s ? 'Dersi düzenle' : 'Yeni ders', [
    { name: 'name', label: 'Ders adı', value: s?.name, required: true },
    ...(s ? [] : [{ name: 'exam', label: 'Sınav', type: 'select', options: [['TYT', 'TYT'], ['AYT', 'AYT']], value: UI.topics.exam }]),
    { name: 'color', label: 'Renk', type: 'color', value: s ? subjectColor(s) : '#2563eb' },
    { name: 'desc', label: 'Açıklama', type: 'textarea', value: s?.desc },
    ...(s ? [{ name: 'archived', label: 'Arşivle', type: 'checkbox', value: s.archived }] : []),
  ], data => s ? saveEdit(s.id, data)
    : DB.put('subjects', { ...data, id: L.uid(), source: 'user', active: true, order: Date.now() }));
}

function topicForm(t, defaults = {}) {
  const x = t || { priority: 2, ...defaults };
  const parents = topicOptions(x.subjectId).filter(([id]) => !t || id !== t.id);
  form(t ? 'Konuyu düzenle' : x.parentId ? 'Yeni alt konu' : 'Yeni konu', [
    { name: 'name', label: 'Konu adı', value: x.name, required: true },
    ...(t && t.source === 'seed' ? [] : [{ name: 'parentId', label: 'Üst konu', type: 'select', options: parents, value: x.parentId || '' }]),
    { name: 'desc', label: 'Açıklama', type: 'textarea', value: x.desc },
    { name: 'priority', label: 'Öncelik', type: 'select', options: Object.entries(PRIORITY).reverse(), value: String(x.priority || 2) },
    { name: 'load', label: 'Zorluk / iş yükü', type: 'select', options: Object.entries(LOAD_NAMES), value: String(L.loadOf(x)) },
    { name: 'est', label: 'Tahmini çalışma süresi (dk)', type: 'number', min: 0, value: x.est || 0 },
    { name: 'tags', label: 'Etiketler (virgülle)', value: (x.tags || []).join(', ') },
  ], data => {
    data.priority = Number(data.priority);
    data.load = Number(data.load);
    data.tags = tagsIn(data.tags);
    if ('parentId' in data) {
      data.parentId = data.parentId || null;
      // Döngü engeli: kendi altına taşınamaz.
      for (let p = data.parentId; t && p; p = topic(p)?.parentId) if (p === t.id) return toast('Konu kendi alt konusunun altına taşınamaz.');
    }
    if (!t) return DB.put('topics', { ...data, id: L.uid(), subjectId: x.subjectId, source: 'user', order: Date.now() });
    return t.source === 'seed' ? saveEdit(t.id, data) : DB.put('topics', { ...S.topics.get(t.id), ...data });
  }, { note: t?.source === 'seed' ? 'Hazır konu: değişiklik ayrı saklanır, kaynak kaydı bozulmaz.' : '' });
}

function topicPanel(id) {
  openPanel(() => {
    const t = topic(id);
    if (!t) return '';
    const s = subject(t.subjectId), o = overlay(id);
    const mine = tasks().filter(x => x.topicId === id && !x.archived);
    const spent = L.minutes(mine.map(x => ({ est: x.actual })));
    const lastDone = mine.map(x => x.doneAt).filter(Boolean).sort().pop();
    const solved = (o.correct || 0) + (o.wrong || 0);
    const rows = distOf(id);
    const years = [...new Set(rows.map(r => r.year))].sort((a, b) => b - a);
    const labels = [...new Set(rows.map(r => r.label))];
    const dist = rows.length ? `<h3>Geçmiş yıllarda soru dağılımı</h3>
      ${rows.some(r => r.match === 'group') ? '<p class="muted small">* birden çok konuyu kapsayan grup satırı; sayı yalnız bu konuya ait değil.</p>' : ''}
      <table><tr><th>Yıl</th>${labels.map(l => `<th>${esc(l)}${rows.find(r => r.label === l).match === 'group' ? ' *' : ''}</th>`).join('')}</tr>
      ${years.map(y => `<tr><td>${y}</td>${labels.map(l => { const r = rows.find(r => r.year === y && r.label === l); return `<td>${r ? `<input class="count" type="number" min="0" data-act="distCount" data-id="${esc(r.id)}" value="${overlay(r.id).count ?? r.count}">` : '—'}</td>`; }).join('')}</tr>`).join('')}</table>
      <p class="muted small">Geçmiş sayılar bir göstergedir; gelecekte soru çıkacağını garanti etmez. Kaynak: unirehberi.com</p>` : '';
    const num = (key, label) => `<label><span>${label}</span><input type="number" min="0" data-act="topicData" data-id="${esc(id)}" data-key="${key}" value="${o[key] || 0}"></label>`;
    return `<p class="muted small">${esc(subjectLabel(s))} · ${t.source === 'seed' ? 'hazır konu' : 'özel konu'}</p><h2>${esc(t.name)}</h2>
      ${t.flag ? `<p class="warn small">${esc(t.flag)}</p>` : ''}${t.desc ? `<p>${esc(t.desc)}</p>` : ''}
      ${summaryBlock(t)}
      <label><span>Öğrenilme durumu</span><select data-act="topicData" data-id="${esc(id)}" data-key="status">${Object.entries(TOPIC_STATUS).map(([v, l]) => `<option value="${v}" ${topicStatus(t, plannedIds()) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label><span>Çalışma türü (tekrar mantığı)</span><select data-act="topicData" data-id="${esc(id)}" data-key="studyType">${Object.entries(STUDY_TYPES).map(([v, l]) => `<option value="${v}" ${topicType(t) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      ${t.nextReview ? `<h3>Tekrarı değerlendir</h3>${gradeButtons('gradeTopic', id)}
        <p class="muted small">Aralık ${t.interval || 1} gün · üst üste başarı ${t.streak || 0}${t.history?.length ? ' · ' + t.history.slice(-5).map(h => `${fmtDate(h.date)}: ${GRADES[h.grade]}`).join(', ') : ''}
        <button class="small" data-act="removeReview" data-id="${esc(id)}">Tekrardan çıkar</button></p>` : ''}
      <label><span>Zorluk / iş yükü (planda ne kadar yer tutacağı)</span><select data-act="topicData" data-id="${esc(id)}" data-key="load">${Object.entries(LOAD_NAMES).map(([v, l]) => `<option value="${v}" ${L.loadOf(t) == v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <button data-act="toggleWeak" data-id="${esc(id)}">${t.weak ? 'Zayıf konulardan çıkar' : '⚑ Oturmadı olarak işaretle'}</button>
      <div class="fields">${num('solved', 'Çözülen soru')}${num('correct', 'Doğru')}${num('wrong', 'Yanlış')}
      <label><span>Sonraki tekrar</span><input type="date" data-act="topicData" data-id="${esc(id)}" data-key="nextReview" value="${esc(o.nextReview)}"></label></div>
      <dl><dt>Başarı</dt><dd>${solved ? Math.round(100 * (o.correct || 0) / solved) + '%' : '—'}</dd><dt>Öncelik</dt><dd>${PRIORITY[t.priority || 2]}</dd>
      <dt>Tahmini süre</dt><dd>${t.est ? fmtMin(t.est) : '—'}</dd><dt>Gerçek süre</dt><dd>${fmtMin(spent)}</dd>
      <dt>Son çalışma</dt><dd>${fmtDate(lastDone)}</dd><dt>Etiketler</dt><dd>${esc((t.tags || []).join(', ')) || '—'}</dd></dl>
      <label><span>Notlar</span><textarea rows="3" data-act="topicData" data-id="${esc(id)}" data-key="notes">${esc(o.notes)}</textarea></label>
      ${resourceSection('topicId', id)}
      <h3>Kartlar</h3>${cards().filter(c => c.topicId === id && !c.archived).map(c => `<div class="leaf"><button class="link" data-act="openCard" data-id="${esc(c.id)}">${esc(c.front || '(görsel)')}</button></div>`).join('') || '<p class="muted">Bağlı kart yok.</p>'}
      <button data-act="newCard" data-subject="${esc(t.subjectId)}" data-topic="${esc(id)}">+ Kart</button>
      <h3>Görevler</h3>${taskList(mine, {}, 'Bağlı görev yok.')}
      <div class="actions"><button data-act="newTask" data-subject="${esc(t.subjectId)}" data-topic="${esc(id)}" data-title="${esc(t.name)}">+ Görev</button>
      <button data-act="newTopic" data-subject="${esc(t.subjectId)}" data-parent="${esc(id)}">+ Alt konu</button>
      <button data-act="editTopic" data-id="${esc(id)}">Düzenle</button>
      <button data-act="copyTopic" data-id="${esc(id)}">Kendi kopyamı oluştur</button>
      <button data-act="archiveTopic" data-id="${esc(id)}">${t.archived ? 'Arşivden çıkar' : 'Arşivle'}</button>
      ${t.source === 'seed' && ['name', 'desc', 'priority', 'est', 'tags', 'load'].some(k => k in o) ? `<button data-act="restoreTopic" data-id="${esc(id)}">Kaynak haline dön</button>` : ''}
      ${t.source === 'user' ? `<button data-act="deleteTopic" data-id="${esc(id)}">Sil</button>` : ''}</div>${dist}`;
  });
}

Object.assign(Actions, {
  exam: d => { UI.topics.exam = d.exam; },
  showRepeats: (d, el) => saveSettings({ showRepeats: el.checked }),
  topicFilter: (d, el) => { UI.topics[d.key] = el.value; },
  openTopic: d => topicPanel(d.id),
  topicData: (d, el) => saveEdit(d.id, { [d.key]: el.type === 'number' ? Math.max(0, Number(el.value) || 0) : el.value }),
  distCount: (d, el) => saveEdit(d.id, { count: Math.max(0, Number(el.value) || 0) }),
  newSubject: () => subjectForm(),
  editSubject: d => subjectForm(subject(d.id)),
  newTopic: d => topicForm(null, { subjectId: d.subject, parentId: d.parent }),
  editTopic: d => topicForm(topic(d.id)),
  archiveTopic: d => S.topics.get(d.id).source === 'seed' ? saveEdit(d.id, { archived: !topic(d.id).archived })
    : DB.put('topics', { ...S.topics.get(d.id), archived: !S.topics.get(d.id).archived }),
  copyTopic: async d => {
    const t = topic(d.id);
    await DB.put('topics', { id: L.uid(), subjectId: t.subjectId, parentId: t.parentId, name: t.name + ' (kopyam)', desc: t.desc, priority: t.priority, est: t.est, tags: t.tags, source: 'user', order: Date.now() });
    toast('Kopya oluşturuldu.');
  },
  restoreTopic: async d => {
    const { name, desc, priority, est, tags, load, ...rest } = overlay(d.id);
    await DB.write([['edits', 'put', rest]]);
  },
  deleteTopic: async d => {
    if ([...S.topics.values()].some(t => t.parentId === d.id)) return toast('Önce alt konuları silin veya taşıyın.');
    if ([...S.tasks.values()].some(t => t.topicId === d.id)) return toast('Bu konuya bağlı görevler var; geçmiş bozulmasın diye arşivleyin.');
    const t = S.topics.get(d.id);
    await DB.del('topics', d.id);
    toast('Konu silindi.', () => DB.put('topics', t));
  },
});

// Arşivlenen dersler dahil arama (üst çubuk).
Pages.search = text => {
  const q = text.toLocaleLowerCase('tr');
  const has = s => String(s || '').toLocaleLowerCase('tr').includes(q);
  const tp = topics().filter(t => has(t.name) || (t.tags || []).some(has)).slice(0, 50);
  const tk = tasks().filter(t => has(t.title) || has(t.notes) || (t.tags || []).some(has)).slice(0, 50);
  const ev = events().filter(e => has(e.title));
  const cd = cards().filter(c => has(c.front) || has(c.back) || has(c.collection) || (c.tags || []).some(has));
  const tr = trials().filter(t => has(t.name) || has(t.publisher) || has(t.note));
  const rs = resources().filter(r => has(r.title) || has(r.desc) || has(r.text) || (r.tags || []).some(has));
  return `<section><h2>Kaynaklar</h2>${rs.map(resourceRow).join('') || '<p class="muted">Sonuç yok.</p>'}</section>
    <section><h2>Kartlar</h2>${cd.map(c => `<div class="leaf"><button class="link" data-act="openCard" data-id="${esc(c.id)}">${esc(c.front || '(görsel)')}</button></div>`).join('') || '<p class="muted">Sonuç yok.</p>'}</section>
    <section><h2>Denemeler</h2>${tr.map(t => `<div class="leaf"><button class="link" data-act="openTrial" data-id="${esc(t.id)}">${esc(t.name)}</button> <span class="muted small">${fmtDate(t.date)}</span></div>`).join('') || '<p class="muted">Sonuç yok.</p>'}</section>
    <section><h2>Konular</h2>${tp.map(t => `<div class="leaf"><button class="link" data-act="openTopic" data-id="${esc(t.id)}">${esc(t.name)}</button> <span class="muted small">${esc(subjectLabel(subject(t.subjectId)))}</span></div>`).join('') || '<p class="muted">Sonuç yok.</p>'}</section>
    <section><h2>Görevler</h2>${taskList(tk, {}, 'Sonuç yok.')}</section>
    <section><h2>Etkinlikler</h2>${ev.map(e => `<div class="leaf"><button class="link" data-act="editEvent" data-id="${esc(e.id)}">${esc(e.title)}</button> <span class="muted small">${fmtDate(e.date)}</span></div>`).join('') || '<p class="muted">Sonuç yok.</p>'}</section>`;
};
