// Flashcard ve hap bilgi (tek 'cards' deposu) + widget önizlemesi.
const CARD_TYPES = { info: 'Hap bilgi', flash: 'Flashcard' };
const SIZES = { small: 'Küçük (2×2)', medium: 'Orta (4×2)', large: 'Büyük (4×4)' };
const MODES = { daily: 'Her gün değiştir', interval: 'Belirli aralıkla', random: 'Rastgele', pinned: 'Tek kartı sabitle' };
UI.cards = { type: '', collection: '', flipped: new Set(), pickSubject: '', pickTopic: '', target: '' };
const PICK_SOURCE = 'Konu özeti';

const cards = () => [...S.cards.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
const collections = () => [...new Set(cards().map(c => c.collection).filter(Boolean))].sort();
// İçe aktarılan yedekten gelebilecek değerleri süz.
const safeImage = src => /^data:image\//.test(src || '') ? src : '';
const safeColor = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#ffffff';

// Büyük fotoğraflar küçültülerek veritabanına data URL olarak yazılır (yedeğe de girer).
async function shrinkImage(file) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(bmp.width * scale), height: Math.round(bmp.height * scale) });
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.85);
}

const face = (c, side) => `<div class="face" style="background:${safeColor(c.color)};color:${L.ink(safeColor(c.color))};font-size:${Number(c.fontSize) || 14}px">
  ${side === 'back' ? `<div>${esc(c.back)}</div>` : `${safeImage(c.image) ? `<img src="${esc(c.image)}" alt="Kart görseli">` : ''}<div>${esc(c.front)}</div>`}</div>`;

function cardForm(card, defaults = {}) {
  const c = card || { type: 'info', color: '#ffffff', fontSize: 14, review: false, ...defaults };
  let image = c.image || '';
  const el = form(card ? 'Kartı düzenle' : 'Yeni kart', [
    { name: 'type', label: 'Tür', type: 'select', options: Object.entries(CARD_TYPES), value: c.type },
    { name: 'collection', label: 'Koleksiyon', value: c.collection, list: collections() },
    { name: 'front', label: 'Ön yüz / hap bilgi metni', type: 'textarea', value: c.front },
    { name: 'back', label: 'Arka yüz (flashcard)', type: 'textarea', value: c.back },
    { name: 'desc', label: 'Açıklama', type: 'textarea', value: c.desc },
    { name: 'subjectId', label: 'Ders', type: 'select', options: subjectOptions(), value: c.subjectId || '' },
    { name: 'topicId', label: 'Konu', type: 'select', options: topicOptions(c.subjectId), value: c.topicId || '' },
    { name: 'tags', label: 'Etiketler (virgülle)', value: (c.tags || []).join(', ') },
    { name: 'source', label: 'Kaynak (kitap, sayfa, bağlantı)', value: c.source },
    { name: 'resourceId', label: 'Kütüphane kaynağı', type: 'select', options: [['', '—'], ...resources().filter(r => !r.archived || r.id === c.resourceId).map(r => [r.id, r.title])], value: c.resourceId || '' },
    { name: 'color', label: 'Kart rengi', type: 'color', value: safeColor(c.color) },
    { name: 'fontSize', label: 'Yazı boyutu', type: 'number', min: 10, value: c.fontSize || 14 },
    { name: 'review', label: 'Tekrar sistemine dahil et', type: 'checkbox', value: c.review },
    { name: 'important', label: 'Önemli (Dashboard’da göster)', type: 'checkbox', value: c.important },
  ], async data => {
    if (!data.front && !image) return toast('Metin veya görsel gerekli. Kart kaydedilmedi.');
    data.tags = tagsIn(data.tags);
    data.fontSize = Math.min(40, Math.max(10, data.fontSize || 14));
    await DB.put('cards', { ...(card ? S.cards.get(card.id) : { id: L.uid(), interval: 0, streak: 0 }), ...data, image, due: card?.due || today() });
  }, {
    onChange: (target, f, opts) => { if (target.name === 'subjectId') f.elements.topicId.innerHTML = opts(topicOptions(target.value), ''); },
    html: `<div class="row presets"><span class="muted small">Hazır görünüm</span>${Object.entries(L.PRESETS).map(([k, p]) => { const bg = p.color || '#475569'; return `<button type="button" data-preset="${k}" style="background:${bg};color:${L.ink(bg)}">${p.name}</button>`; }).join('')}</div>
      <p class="muted small">Fotoğraf veya ekran görüntüsü seç, ya da Ctrl+V ile yapıştır. PDF’den eklemek için ekran görüntüsü al veya metni kopyala.</p>
      <div class="row"><input type="file" accept="image/*" data-image><button type="button" data-remove>Görseli kaldır</button></div><img class="preview" alt="Seçilen görsel" hidden>`,
  });
  const show = () => { const img = el.querySelector('.preview'); img.hidden = !safeImage(image); img.src = safeImage(image); };
  const use = async file => {
    if (!file) return;
    try { image = await shrinkImage(file); show(); } catch { toast('Bu görsel okunamadı.'); }
  };
  el.querySelector('[data-image]').addEventListener('change', e => use(e.target.files[0]));
  for (const b of el.querySelectorAll('[data-preset]')) b.onclick = () => {
    const s = L.styled({}, b.dataset.preset, subjectColor(subject(el.elements.subjectId.value)));
    el.elements.color.value = s.color;
    el.elements.fontSize.value = s.fontSize;
  };
  el.querySelector('[data-remove]').onclick = () => { image = ''; show(); };
  el.addEventListener('paste', e => {
    const file = [...e.clipboardData.files].find(f => f.type.startsWith('image/'));
    if (file) { e.preventDefault(); use(file); }
  });
  show();
}

function cardPanel(id) {
  openPanel(() => {
    const c = S.cards.get(id);
    if (!c) return '';
    const t = topic(c.topicId);
    return `<p class="muted small">${CARD_TYPES[c.type]}${c.collection ? ' · ' + esc(c.collection) : ''}${c.archived ? ' · arşivde' : ''}</p>${face(c, 'front')}${c.back ? face(c, 'back') : ''}
      ${c.desc ? `<p class="note">${esc(c.desc)}</p>` : ''}
      <dl><dt>Ders</dt><dd>${esc(subjectLabel(subject(c.subjectId))) || '—'}</dd><dt>Konu</dt><dd>${t ? esc(t.name) : '—'}</dd>
      <dt>Etiketler</dt><dd>${esc((c.tags || []).join(', ')) || '—'}</dd><dt>Kaynak</dt><dd>${esc(c.source) || '—'}</dd>
      <dt>Tekrar</dt><dd>${c.review ? fmtDate(c.due) : 'kapalı'}</dd></dl>
      ${S.resources.get(c.resourceId) ? resourceRow(S.resources.get(c.resourceId)) : ''}
      <div class="actions"><button data-act="editCard" data-id="${esc(id)}">Düzenle</button>
      <button data-act="archiveCard" data-id="${esc(id)}">${c.archived ? 'Arşivden çıkar' : 'Arşivle'}</button>
      <button data-act="pinCard" data-id="${esc(id)}">Widget’a sabitle</button><button data-act="deleteCard" data-id="${esc(id)}">Sil</button></div>`;
  });
}

function cardReview(c) {
  const open = UI.cards.flipped.has(c.id);
  return `${face(c, 'front')}${open ? face(c, 'back') + (c.desc ? `<p class="note">${esc(c.desc)}</p>` : '') + gradeButtons('gradeCard', c.id)
    : `<div class="actions"><button class="primary" data-act="flip" data-id="${esc(c.id)}">${c.type === 'flash' ? 'Cevabı göster' : 'Değerlendir'}</button></div>`}`;
}

const widgetConfig = () => ({ preset: '', mode: 'daily', size: 'medium', interval: 60, collection: '', ...S.meta.get('widget') });

function widgetPreview() {
  const w = widgetConfig();
  const c = L.widgetCard(cards(), w);
  const sel = (key, options) => `<label class="inline"><select data-act="widget" data-key="${key}">${options.map(([v, l]) => `<option value="${esc(v)}" ${w[key] === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
  return `<details class="card" data-widget ${UI.cards.widgetOpen ? 'open' : ''}><summary><b>Android widget önizlemesi</b></summary>
    <p class="muted small">Bu önizleme. Gerçek ana ekran widget’ı yalnız Android uygulamasında çalışır (README); buradaki ayarlar yedek dosyasıyla telefona taşınır.</p>
    <div class="row">${sel('preset', [['', 'Kartın kendi görünümü'], ...Object.entries(L.PRESETS).map(([k, p]) => [k, p.name])])}${sel('mode', Object.entries(MODES))}${sel('size', Object.entries(SIZES))}${sel('collection', [['', 'Tüm kartlar'], ...collections().map(x => [x, x])])}
    ${w.mode === 'interval' ? `<label class="inline">dk <input type="number" min="1" data-act="widget" data-key="interval" value="${w.interval}"></label>` : ''}
    ${w.mode === 'random' ? '<button data-act="go" data-page="cards">Başka kart</button>' : ''}</div>
    ${c ? `<a class="widget ${w.size}" href="#cards/${encodeURIComponent(c.id)}">${face(L.styled(c, w.preset, subjectColor(subject(c.subjectId))), 'front')}</a>` : '<p class="muted">Kart yok.</p>'}</details>`;
}

// Konu özetinden satır seç: seçilen her satır bir karta (widget parçasına) dönüşür.
// Widget metni: konu adı başlık satırı, altında seçilen satırlar. Aynı widget'a başka konular da eklenebilir.
const pickLines = t => {
  const s = L.summaryFor(t.name);
  return s ? [...s.points, ...s.symbols.map(([k, v]) => `${k}: ${v}`)] : [];
};
const pickedCards = () => cards().filter(c => c.source === PICK_SOURCE && !c.archived);
const target = () => pickedCards().find(c => c.id === UI.cards.target);
const has = (c, text) => !!c && c.front.split('\n').includes(text);
const widgetName = c => c.front.split('\n').filter(Boolean).slice(0, 2).join(' – ').slice(0, 60);

async function addLines(t, lines) {
  const card = target() || { id: L.uid(), type: 'info', front: '', source: PICK_SOURCE, collection: subjectLabel(subject(t.subjectId)), subjectId: t.subjectId, topicId: t.id, color: '#ffffff', fontSize: 14, review: false, interval: 0, streak: 0, due: today() };
  const old = card.front ? card.front.split('\n') : [], fresh = lines.filter(x => !old.includes(x));
  if (!fresh.length) return toast('Bu satırlar widget’ta zaten var.');
  // Satırlar kendi konu başlığının altına girer.
  const at = old.indexOf(t.name);
  if (at < 0) old.push(...(old.length ? [''] : []), t.name, ...fresh);
  else { let end = at + 1; while (end < old.length && old[end]) end++; old.splice(end, 0, ...fresh); }
  await DB.put('cards', { ...card, front: old.join('\n') });
  UI.cards.target = card.id;
}

async function removeLine(card, text) {
  const blocks = card.front.split('\n\n').map(b => b.split('\n').filter((x, i) => !i || x !== text)).filter(b => b.length > 1);
  if (blocks.length) await DB.put('cards', { ...card, front: blocks.map(b => b.join('\n')).join('\n\n') });
  else { await DB.del('cards', card.id); UI.cards.target = ''; }
}

function picker() {
  const f = UI.cards;
  const list = activeTopics().filter(t => t.subjectId === f.pickSubject && L.summaryFor(t.name)).sort((a, b) => a.order - b.order);
  const t = list.find(x => x.id === f.pickTopic), card = target();
  const sel = (key, options) => `<select data-act="cardPick" data-key="${key}">${options.map(([v, l]) => `<option value="${esc(v)}" ${f[key] === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  return `<section class="card"><b>Konu özetinden widget’a ekle</b>
    <div class="row">${sel('pickSubject', [['', 'Ders seç'], ...subjectOptions().filter(([v]) => v)])}${f.pickSubject ? sel('pickTopic', [['', 'Konu seç'], ...list.map(x => [x.id, x.name])]) : ''}
      <label class="inline">Nereye: ${sel('target', [['', 'Yeni widget'], ...pickedCards().map(c => [c.id, widgetName(c)])])}</label></div>
    ${t ? `<div class="row"><button class="primary" data-act="pickAll" data-id="${esc(t.id)}">Konunun tamamını ekle</button></div>${pickLines(t).map((text, i) => `<div class="leaf pick"><button data-act="pickLine" data-id="${esc(t.id)}" data-i="${i}" aria-pressed="${has(card, text)}">${has(card, text) ? '✓ Eklendi' : '+ Ekle'}</button><span>${esc(text)}</span></div>`).join('')}` : ''}</section>`;
}

Pages.cards = () => {
  const f = UI.cards;
  const list = cards().filter(c => !!c.archived === (f.type === 'archived') && (!f.type || f.type === 'archived' || c.type === f.type) && (!f.collection || c.collection === f.collection));
  const sel = (key, options) => `<select data-act="cardFilter" data-key="${key}">${options.map(([v, l]) => `<option value="${esc(v)}" ${f[key] === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  return `<div class="row"><button class="primary" data-act="newCard">+ Kart</button>
      ${sel('type', [['', 'Tümü'], ...Object.entries(CARD_TYPES), ['archived', 'Arşiv']])}${sel('collection', [['', 'Tüm koleksiyonlar'], ...collections().map(x => [x, x])])}</div>
    ${picker()}
    ${widgetPreview()}
    ${quickInput('card', 'kendi notunu yaz')}
    <div class="cardgrid">${list.map(c => `<div class="tilebox"><button class="tile" data-act="openCard" data-id="${esc(c.id)}">${face(c, 'front')}<span class="muted small">${CARD_TYPES[c.type]}${c.collection ? ' · ' + esc(c.collection) : ''}</span></button>${delButton('deleteCard', c.id)}</div>`).join('')}</div>
    ${list.length ? '' : '<p class="muted">Henüz parça yok. Yukarıdan ders ve konu seçip satır ekle.</p>'}`;
};

Object.assign(Actions, {
  newCard: d => cardForm(null, { subjectId: d.subject, topicId: d.topic }),
  editCard: d => cardForm(S.cards.get(d.id)),
  openCard: d => cardPanel(d.id),
  cardFilter: (d, el) => { UI.cards[d.key] = el.value; },
  widget: (d, el) => DB.put('meta', { ...widgetConfig(), id: 'widget', [d.key]: d.key === 'interval' ? Math.max(1, Number(el.value) || 60) : el.value }),
  pinCard: async d => {
    await DB.put('meta', { ...widgetConfig(), id: 'widget', mode: 'pinned', cardId: d.id, collection: '' });
    toast('Widget önizlemesine sabitlendi.');
  },
  archiveCard: d => DB.put('cards', { ...S.cards.get(d.id), archived: !S.cards.get(d.id).archived }),
  deleteCard: async d => {
    const c = S.cards.get(d.id);
    await DB.del('cards', d.id);
    toast('Kart silindi.', () => DB.put('cards', c));
  },
  cardPick: (d, el) => { UI.cards[d.key] = el.value; if (d.key === 'pickSubject') UI.cards.pickTopic = ''; },
  pickFrom: d => {
    Object.assign(UI.cards, { pickSubject: S.topics.get(d.id).subjectId, pickTopic: d.id });
    closePanel();
    location.hash = 'cards';
  },
  pickLine: async d => {
    const t = S.topics.get(d.id), text = pickLines(t)[d.i];
    if (has(target(), text)) return removeLine(target(), text);
    await addLines(t, [text]);
  },
  pickAll: async d => {
    const t = S.topics.get(d.id);
    await addLines(t, pickLines(t));
  },
  flip: d => { UI.cards.flipped.add(d.id); },
  gradeCard: async d => {
    const c = S.cards.get(d.id), grade = Number(d.grade);
    const s = L.schedule(c, grade, today(), { type: 'ezber' });
    UI.cards.flipped.delete(c.id);
    await DB.put('cards', { ...c, interval: s.interval, streak: s.streak, due: s.due, lastGrade: grade });
    toast(`Sonraki tekrar: ${fmtDate(s.due)}.`, () => DB.put('cards', c));
  },
});

document.addEventListener('toggle', e => { if (e.target.matches?.('[data-widget]')) UI.cards.widgetOpen = e.target.open; }, true);
