// Ortak UI: yönlendirme, olay dağıtımı, form penceresi, veri yardımcıları.
const S = DB.S;
const Pages = {};   // ad -> () => html
const Actions = {}; // data-act -> (dataset, element, event)
const UI = { page: 'dashboard', search: '' };
const $ = sel => document.querySelector(sel);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const today = () => L.iso(new Date());
const fmtDate = (s, opts = { day: 'numeric', month: 'short' }) => s ? L.parse(s).toLocaleDateString('tr-TR', opts) : '—';
const fmtMin = m => m >= 60 ? `${Math.floor(m / 60)} sa${m % 60 ? ` ${m % 60} dk` : ''}` : `${m || 0} dk`;
const tagsIn = s => String(s || '').split(',').map(x => x.trim()).filter(Boolean);
const COLORS = ['#2563eb', '#7c3aed', '#059669', '#d97706', '#dc2626', '#0891b2', '#be185d', '#4d7c0f', '#475569', '#9333ea'];

const settings = () => ({ reviewCount: 3, ...S.meta.get('settings') });
const saveSettings = patch => DB.put('meta', { ...settings(), ...patch, id: 'settings' });
const DAYS = [[1, 'Pzt'], [2, 'Sal'], [3, 'Çar'], [4, 'Per'], [5, 'Cum'], [6, 'Cmt'], [0, 'Paz']];
const examProgress = exam => L.progress(subjects(), topics(), exam);
const overlay = id => S.edits.get(id) || { id };
const saveEdit = (id, patch) => DB.put('edits', { ...overlay(id), ...patch });
// Görünen kayıt = kaynak kaydı + kullanıcının üzerine yazdıkları.
const view = (row) => row && { ...row, ...S.edits.get(row.id) };
const subjects = () => [...S.subjects.values()].map(view).sort((a, b) => a.order - b.order);
const subject = id => view(S.subjects.get(id));
const topic = id => view(S.topics.get(id));
const topics = () => [...S.topics.values()].map(view).sort((a, b) => a.order - b.order);
const subjectLabel = s => s ? `${s.exam} ${s.name}` : '';
const subjectColor = s => s ? s.color || L.SUBJECTS[s.name]?.[0] || COLORS[s.order % COLORS.length] : '#64748b';
// Uzaktan okunan ders etiketi: TYT açık, AYT dolu.
const subjectTag = s => s ? `<span class="tag ${s.exam === 'AYT' ? 'solid' : ''}">${esc(s.exam)} ${esc(L.SUBJECTS[s.name]?.[1] || s.name)}</span>` : '';
// Görev satırı ve takvim kutusu için: ders adı etikete taşınır, başlıkta konu kalır.
function taskLabel(t) {
  const s = subject(t.subjectId), prefix = s ? `${s.exam} ${s.name}: ` : '';
  const practice = t.kind === 'practice';
  let title = prefix && t.title.startsWith(prefix) ? t.title.slice(prefix.length) : t.title;
  if (practice) title = title.replace(/ – soru çözümü$/, '');
  return `${subjectTag(s)}${practice ? '<span class="tag q">Soru</span>' : ''}<span>${esc(title)}</span>`;
}
const tasks = () => [...S.tasks.values()].sort((a, b) => (a.date || '').localeCompare(b.date || '') || a.order - b.order);
const events = () => [...S.events.values()].sort((a, b) => a.date.localeCompare(b.date));

const subjectOptions = () => [['', '—'], ...subjects().filter(s => s.active && !s.archived).map(s => [s.id, subjectLabel(s)])];
// AYT'de TYT konusunu aynen tekrar eden başlıklar listelerde gizlenir (silinmez; Konular'dan gösterilebilir).
const isRepeat = (t, all = topics()) => {
  const parent = t.parentId && all.find(p => p.id === t.parentId);
  return !settings().showRepeats && (parent ? isRepeat(parent, all) : !!L.twin(t, subjects(), all));
};
const topicLabel = t => `${subjectLabel(subject(t.subjectId))}: ${t.name}`;
const activeTopics = () => { const all = topics(), on = new Set(subjects().filter(s => s.active && !s.archived).map(s => s.id)); return all.filter(t => on.has(t.subjectId) && !t.archived && !isRepeat(t, all)); };
// Görev başlığı için otomatik tamamlama önerileri.
const suggestions_ = () => [...new Set([...activeTopics().map(topicLabel), ...[...S.routines.values()].map(r => r.title)])];
const topicByLabel = text => activeTopics().find(t => topicLabel(t).toLocaleLowerCase('tr') === text.trim().toLocaleLowerCase('tr'));
function topicOptions(subjectId) {
  const every = topics(), all = every.filter(t => t.subjectId === subjectId && !t.archived && !isRepeat(t, every));
  const walk = (parent, depth) => all.filter(t => (t.parentId || null) === parent)
    .flatMap(t => [[t.id, '– '.repeat(depth) + t.name], ...walk(t.id, depth + 1)]);
  return [['', '—'], ...walk(null, 0)];
}

/* Form penceresi. fields: {name,label,type,value,options,required,min}; 'days' = haftanın günleri. */
function form(title, fields, onSave, { onChange, note, html = '', ok = 'Kaydet', cancel = 'Vazgeç' } = {}) {
  const dlg = $('#dialog');
  const opts = (list, value) => list.map(([v, t]) => `<option value="${esc(v)}" ${v === value ? 'selected' : ''}>${esc(t)}</option>`).join('');
  const input = f => {
    const attrs = `name="${f.name}" ${f.required ? 'required' : ''} ${f.min != null ? `min="${f.min}"` : ''}`;
    if (f.type === 'days') return `<span class="days">${DAYS.map(([v, l]) => `<label class="checkbox"><input type="checkbox" name="${f.name}" value="${v}" ${(f.value || []).includes(v) ? 'checked' : ''}>${l}</label>`).join('')}</span>`;
    if (f.type === 'checklist') { const on = f.value || []; return `<input type="search" placeholder="Listede ara" data-filter><span class="checklist">${[...f.options].sort((a, b) => on.includes(b[0]) - on.includes(a[0])).map(([v, l]) => `<label class="checkbox"><input type="checkbox" name="${f.name}" value="${esc(v)}" ${on.includes(v) ? 'checked' : ''}>${esc(l)}</label>`).join('') || '<span class="muted small">Seçenek yok.</span>'}</span>`; }
    if (f.type === 'select') return `<select ${attrs}>${opts(f.options, f.value)}</select>`;
    if (f.type === 'textarea') return `<textarea ${attrs} rows="3">${esc(f.value)}</textarea>`;
    if (f.list) return `<input ${attrs} value="${esc(f.value)}" list="list-${f.name}"><datalist id="list-${f.name}">${f.list.map(v => `<option value="${esc(v)}">`).join('')}</datalist>`;
    if (f.type === 'checkbox') return `<input type="checkbox" ${attrs} ${f.value ? 'checked' : ''}>`;
    return `<input type="${f.type || 'text'}" ${attrs} value="${esc(f.value)}">`;
  };
  dlg.innerHTML = `<form><h2>${esc(title)}</h2>${note ? `<p class="muted">${esc(note)}</p>` : ''}
    <div class="fields">${fields.map(f => { const tag = ['days', 'checklist'].includes(f.type) ? 'div' : 'label'; return `<${tag} class="field ${f.type || 'text'}" data-field="${f.name}"><span>${esc(f.label)}</span>${input(f)}</${tag}>`; }).join('')}</div>${html}
    <div class="row end"><button type="button" data-close>${esc(cancel)}</button><button class="primary">${esc(ok)}</button></div></form>`;
  const el = dlg.querySelector('form');
  el.querySelector('[data-close]').onclick = () => dlg.close();
  el.oninput = e => {
    if (!e.target.matches('[data-filter]')) return;
    const q = e.target.value.toLocaleLowerCase('tr');
    for (const item of e.target.nextElementSibling.querySelectorAll('label')) item.hidden = !item.textContent.toLocaleLowerCase('tr').includes(q);
  };
  // Arama kutusunda Enter formu göndermesin.
  el.onkeydown = e => { if (e.key === 'Enter' && e.target.matches('[data-filter]')) e.preventDefault(); };
  if (onChange) el.onchange = e => onChange(e.target, el, opts);
  el.onsubmit = async e => {
    e.preventDefault();
    const data = {};
    for (const f of fields) {
      if (f.type === 'days') { data[f.name] = [...el.querySelectorAll(`[name="${f.name}"]:checked`)].map(c => Number(c.value)); continue; }
      if (f.type === 'checklist') { data[f.name] = [...el.querySelectorAll(`[name="${f.name}"]:checked`)].map(c => c.value); continue; }
      const c = el.elements[f.name];
      data[f.name] = f.type === 'checkbox' ? c.checked : f.type === 'number' ? Number(c.value) || 0 : c.value.trim();
      if (f.required && !data[f.name]) return c.focus();
    }
    dlg.close();
    await onSave(data);
    await refresh();
  };
  dlg.showModal();
  return el;
}

function toast(message, undo, label = 'Geri al') {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(message)}</span>${undo ? `<button>${esc(label)}</button>` : ''}`;
  el.hidden = false;
  clearTimeout(el.timer);
  el.timer = setTimeout(() => el.hidden = true, 6000);
  if (undo) el.querySelector('button').onclick = async () => { el.hidden = true; await undo(); await refresh(); };
}

function render() {
  if (!Pages[UI.page]) UI.page = 'dashboard';
  $('#back').hidden = UI.page === 'dashboard';
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('active', a.dataset.page === UI.page));
  $('#title').textContent = document.querySelector(`nav a[data-page="${UI.page}"]`).textContent;
  $('#main').innerHTML = UI.search ? Pages.search(UI.search) : Pages[UI.page]();
  $('#suggest').innerHTML = suggestions_().map(v => `<option value="${esc(v)}">`).join('');
  if (UI.panel) UI.panel();
}

// Çalışılan konuları tekrara alır, rutinlerin eksik görevlerini üretir.
async function syncRoutines() {
  for (const { id, patch } of L.enroll(topics(), [...S.tasks.values()], today())) await saveEdit(id, patch);
  const p = L.practice([...S.tasks.values()], today(), S.meta.get('weekly')?.since || today());
  if (p.put.length || p.del.length) await DB.write([...p.del.map(id => ['tasks', 'delete', id]), ...p.put.map(t => ['tasks', 'put', t])]);
  const moved = L.shift([...S.tasks.values()], today(), settings().examDate);
  if (moved.length) {
    await DB.write(moved.map(t => ['tasks', 'put', t]));
    toast(`${moved.length} tamamlanmayan görev ileri kaydırıldı.`);
  }
  if (!S.routines.size) return;
  const gate = L.gateProblem([...S.routines.values()], topics(), [...S.tasks.values()], today());
  if (gate.put.length) await DB.write([...gate.del.map(id => ['tasks', 'delete', id]), ...gate.put.map(r => ['routines', 'put', r])]);
  const r = L.generate([...S.routines.values()], [...S.tasks.values()], {
    today: today(),
    pct: { TYT: examProgress('TYT'), AYT: examProgress('AYT') },
  });
  await DB.write([...r.del.map(id => ['tasks', 'delete', id]), ...r.tasks.map(t => ['tasks', 'put', t]), ...r.routines.map(x => ['routines', 'put', x])]);
}
const refresh = async () => { await syncRoutines(); render(); };

// Yan pencereden açılan pencere öncekini hatırlar.
const panels = [];
let watcher = null;
function openPanel(fn, back) {
  if (UI.panel && !back) panels.push(UI.panelFn);
  UI.panelFn = fn;
  // Telefonun geri hareketi ve Esc (destekleyen tarayıcıda) bir önceki pencereye döner.
  if (window.CloseWatcher && !watcher) { watcher = new CloseWatcher(); watcher.onclose = () => { watcher = null; panelBack(); }; }
  UI.panel = () => {
    const html = fn();
    if (!html) return closePanel();
    const f = document.activeElement?.closest('#panel') && { ...document.activeElement.dataset };
    $('#panel').innerHTML = `<button class="close" data-act="closePanel" aria-label="Kapat">✕</button>${panels.length ? '<button class="small" data-act="panelBack">‹ Geri</button>' : ''}${html}`;
    $('#panel').hidden = false;
    // Yeniden çizimde odak kaybolmasın (Tab ile alan gezme).
    if (f && f.act) [...$('#panel').querySelectorAll('[data-act]')].find(el => ['act', 'id', 'key'].every(k => el.dataset[k] === f[k]))?.focus();
  };
  UI.panel();
}
function closePanel() {
  UI.panel = null;
  panels.length = 0;
  watcher?.destroy();
  watcher = null;
  $('#panel').hidden = true;
}
function panelBack() { panels.length ? openPanel(panels.pop(), true) : closePanel(); }
Actions.panelBack = panelBack;
Actions.back = () => history.length > 1 ? history.back() : (location.hash = 'dashboard');
Actions.closePanel = closePanel;
Actions.go = d => { location.hash = d.page; };
Actions.menu = () => $('nav').classList.toggle('open');
Actions.toggleAdd = () => $('header').classList.toggle('adding');

async function start() {
  try { await DB.init(); }
  catch (e) { $('#main').innerHTML = `<p class="warn">Veritabanı açılamadı: ${esc(e?.message)}. Gizli pencere yerine normal pencerede deneyin.</p>`; return; }

  const run = async (act, el, e) => {
    try { await Actions[act](el.dataset, el, e); if (act !== 'closePanel' && act !== 'back') await refresh(); }
    catch (err) { console.error(err); toast('İşlem başarısız: ' + err.message); }
  };
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (el && !el.matches('select, input, textarea')) run(el.dataset.act, el, e);
  });
  document.addEventListener('change', e => {
    const el = e.target.closest('select[data-act], input[data-act], textarea[data-act]');
    if (el) run(el.dataset.act, el, e);
  });
  $('#search').addEventListener('input', e => { UI.search = e.target.value.trim(); render(); });
  const route = () => {
    const [page, arg] = location.hash.slice(1).split('/');
    UI.page = page || 'dashboard';
    UI.search = $('#search').value = '';
    closePanel();
    $('nav').classList.remove('open');
    $('header').classList.remove('adding');
    render();
    if (page === 'cards' && arg) cardPanel(decodeURIComponent(arg)); // widget'tan kart açma
  };
  addEventListener('hashchange', route);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !window.CloseWatcher && !$('#dialog').open) closePanel(); });
  if (DB.volatile) $('#main').insertAdjacentHTML('beforebegin', '<div class="banner">Bu açılışta <b>veriler kaydedilmiyor</b>: tarayıcı depolamaya izin vermiyor. Sayfa kapanınca değişiklikler silinir. Bu dosya kendiliğinden tarayıcıya geçemez.</div>');
  await syncRoutines();
  route();
  startApp();
}
