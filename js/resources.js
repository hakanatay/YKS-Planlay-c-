// Kaynak kütüphanesi. Dosyalar 'files' deposunda Blob olarak durur.
const RES_TYPES = { video: 'YouTube video', playlist: 'YouTube playlist', pdf: 'PDF', image: 'Görsel', web: 'Web bağlantısı', note: 'Metin notu', file: 'Dosya' };
const FILE_TYPES = ['pdf', 'image', 'file'];
const MAX_FILE_MB = 50;
UI.res = { q: '', type: '', subject: '', tag: '', category: '' };

const resources = () => [...S.resources.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
const unique = list => [...new Set(list.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'tr'));
// Görevin doğrudan bağlı kaynakları + konusuna bağlı olanlar.
const resourcesFor = ({ taskId, topicId, eventId }) => resources().filter(r => !r.archived
  && ((taskId && r.taskIds?.includes(taskId)) || (topicId && r.topicIds?.includes(topicId)) || (eventId && r.eventIds?.includes(eventId))));
const safeThumb = url => /^https:\/\/i\.ytimg\.com\//.test(url || '') ? url : '';

// Yalnız PDF ve raster görsel sekmede açılır; diğer dosyalar (ör. HTML) uygulama adresinde çalışmasın diye indirilir.
function openFile(id) {
  const f = S.files.get(id);
  if (!f) return toast('Dosya bulunamadı.');
  if (window.AndroidBridge) { // WebView blob adresi açamaz: telefona kaydet
    const reader = new FileReader();
    reader.onload = () => AndroidBridge.save(f.name, f.blob.type, reader.result.split(',')[1], true);
    return reader.readAsDataURL(f.blob);
  }
  const url = URL.createObjectURL(f.blob);
  const inline = /^(application\/pdf|image\/(png|jpeg|gif|webp))$/.test(f.blob.type);
  const a = Object.assign(document.createElement('a'), { href: url, ...(inline ? { target: '_blank', rel: 'noopener' } : { download: f.name }) });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

const openControl = r => FILE_TYPES.includes(r.type) ? `<button class="small" data-act="openFile" data-id="${esc(r.fileId)}">Aç</button>`
  : L.safeUrl(r.url) ? `<a class="button small" href="${esc(r.url)}" target="_blank" rel="noopener">Aç ↗</a>` : '';

const resourceRow = r => `<div class="row res">${safeThumb(r.thumb) ? `<img class="thumb" src="${esc(r.thumb)}" alt="">` : ''}
  <button class="link grow" data-act="openResource" data-id="${esc(r.id)}">${esc(r.title)}</button>
  <span class="muted small">${RES_TYPES[r.type]}${r.category ? ' · ' + esc(r.category) : ''}</span>${openControl(r)}${delButton('deleteResource', r.id)}</div>`;

// Görev / konu / etkinlik detayında kullanılan bölüm. key: taskId | topicId | eventId
const resourceSection = (key, id, extra) => {
  const list = resourcesFor({ [key]: id, ...extra });
  return `<h3>Kaynaklar</h3>${list.map(resourceRow).join('') || '<p class="muted">Bağlı kaynak yok.</p>'}
    <div class="actions"><button data-act="newResource" data-${key.toLowerCase().replace('id', '')}="${esc(id)}">+ Yeni kaynak</button>
    <button data-act="linkResource" data-key="${key}" data-id="${esc(id)}">Kütüphaneden bağla</button></div>`;
};

async function youtubeInfo(url) {
  const res = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(url), { signal: AbortSignal.timeout(6000) });
  return res.ok ? res.json() : {};
}

function resourceForm(res, defaults = {}) {
  const r = res || { type: 'web', topicIds: [], taskIds: [], eventIds: [], ...defaults };
  let thumb = r.thumb || '';
  const topicList = topics().filter(t => !t.archived && (subject(t.subjectId)?.active || r.topicIds?.includes(t.id)))
    .map(t => [t.id, `${subjectLabel(subject(t.subjectId))} – ${t.name}`]);
  const taskList_ = tasks().filter(t => (L.open(t) && !t.routineId) || r.taskIds?.includes(t.id)).map(t => [t.id, `${fmtDate(t.date)} ${t.title}`]);
  const eventList = events().filter(e => e.date >= today() || r.eventIds?.includes(e.id)).map(e => [e.id, `${fmtDate(e.date)} ${e.title}`]);

  const el = form(res ? 'Kaynağı düzenle' : 'Yeni kaynak', [
    { name: 'type', label: 'Kaynak türü', type: 'select', options: Object.entries(RES_TYPES), value: r.type },
    { name: 'url', label: 'Bağlantı (URL)', type: 'text', value: r.url },
    { name: 'title', label: 'Başlık (YouTube için boş bırakılabilir)', value: r.title },
    { name: 'desc', label: 'Açıklama', type: 'textarea', value: r.desc },
    { name: 'text', label: 'Not metni', type: 'textarea', value: r.text },
    { name: 'subjectId', label: 'Ders', type: 'select', options: subjectOptions(), value: r.subjectId || '' },
    { name: 'category', label: 'Kategori', value: r.category, list: unique(resources().map(x => x.category)) },
    { name: 'tags', label: 'Etiketler (virgülle)', value: (r.tags || []).join(', ') },
    { name: 'topicIds', label: 'Konular (birden çok seçilebilir)', type: 'checklist', options: topicList, value: r.topicIds },
    { name: 'taskIds', label: 'Görevler', type: 'checklist', options: taskList_, value: r.taskIds },
    { name: 'eventIds', label: 'Etkinlikler', type: 'checklist', options: eventList, value: r.eventIds },
  ], async data => {
    const id = res?.id || L.uid();
    let fileId = res?.fileId || '';
    const file = el.querySelector('[data-file]').files[0];
    data.url = data.url && !/^[a-z][a-z0-9+.-]*:/i.test(data.url) ? 'https://' + data.url : data.url;
    if (data.url && !L.safeUrl(data.url)) return toast('Yalnız http/https bağlantısı eklenebilir. Kaynak kaydedilmedi.');
    if (['video', 'playlist', 'web'].includes(data.type) && !data.url) return toast('Bu tür için bağlantı gerekli. Kaynak kaydedilmedi.');
    if (FILE_TYPES.includes(data.type)) {
      if (file) {
        if (file.size > MAX_FILE_MB * 1048576) return toast(`Dosya ${MAX_FILE_MB} MB’tan büyük. Kaynak kaydedilmedi.`);
        if (data.type === 'pdf' && file.type !== 'application/pdf') return toast('PDF dosyası seçmelisin. Kaynak kaydedilmedi.');
        if (data.type === 'image' && !file.type.startsWith('image/')) return toast('Görsel dosyası seçmelisin. Kaynak kaydedilmedi.');
        const newId = L.uid();
        await DB.put('files', { id: newId, name: file.name, blob: file });
        if (fileId) await DB.del('files', fileId);
        fileId = newId;
      }
      if (!fileId) return toast('Dosya seçilmedi. Kaynak kaydedilmedi.');
    } else if (fileId) {
      await DB.del('files', fileId);
      fileId = '';
    }
    data.tags = tagsIn(data.tags);
    data.title ||= file?.name || data.url || data.text.slice(0, 40) || 'Adsız kaynak';
    await DB.put('resources', { ...(res && S.resources.get(id)), ...data, id, fileId, thumb: L.youtube(data.url)?.thumb || (data.url === r.url || thumb !== r.thumb ? thumb : '') });
  }, {
    html: `<label data-filebox><span>Dosya (en çok ${MAX_FILE_MB} MB)${r.fileId ? ' — kayıtlı: ' + esc(S.files.get(r.fileId)?.name) : ''}</span><input type="file" data-file></label>`,
    onChange: async (target, f) => {
      if (target.name === 'url') {
        const yt = L.youtube(target.value);
        if (yt) {
          f.elements.type.value = yt.type;
          try {
            const info = await youtubeInfo(target.value);
            if (!f.elements.title.value && info.title) f.elements.title.value = info.title;
            thumb = safeThumb(info.thumbnail_url) || thumb;
          } catch { /* çevrimdışı ya da erişilemiyor: başlık elle yazılır */ }
        }
      }
      show(f);
    },
  });
  const show = f => {
    const type = f.elements.type.value;
    f.querySelector('[data-filebox]').hidden = !FILE_TYPES.includes(type);
    f.querySelector('[data-field="url"]').hidden = FILE_TYPES.includes(type) || type === 'note';
    f.querySelector('[data-field="text"]').hidden = type !== 'note';
  };
  show(el);
}

function resourcePanel(id) {
  openPanel(() => {
    const r = S.resources.get(id);
    if (!r) return '';
    const yt = ['video', 'playlist'].includes(r.type) && L.youtube(r.url);
    const links = (ids, get, act, label) => (ids || []).map(get).filter(Boolean)
      .map(x => `<div class="leaf"><button class="link" data-act="${act}" data-id="${esc(x.id)}">${esc(label(x))}</button></div>`).join('') || '<p class="muted">Yok.</p>';
    return `<p class="muted small">${RES_TYPES[r.type]}${r.category ? ' · ' + esc(r.category) : ''}${r.archived ? ' · arşivde' : ''}</p><h2>${esc(r.title)}</h2>
      ${yt && UI.res.playing === id ? `<iframe class="player" src="${esc(yt.embed)}" title="${esc(r.title)}" allow="encrypted-media; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
    : yt ? `${safeThumb(r.thumb) ? `<img class="player" src="${esc(r.thumb)}" alt="">` : ''}<button data-act="play" data-id="${esc(id)}">▶ Uygulamada oynat</button>` : ''}
      <div class="actions">${openControl(r)}</div>
      ${r.desc ? `<p>${esc(r.desc)}</p>` : ''}${r.type === 'note' ? `<p class="note">${esc(r.text)}</p>` : ''}
      <dl><dt>Ders</dt><dd>${esc(subjectLabel(subject(r.subjectId))) || '—'}</dd><dt>Etiketler</dt><dd>${esc((r.tags || []).join(', ')) || '—'}</dd></dl>
      <h3>Konular</h3>${links(r.topicIds, topic, 'openTopic', t => `${subjectLabel(subject(t.subjectId))} – ${t.name}`)}
      <h3>Görevler</h3>${links(r.taskIds, x => S.tasks.get(x), 'openTask', t => t.title)}
      <h3>Etkinlikler</h3>${links(r.eventIds, x => S.events.get(x), 'editEvent', e => e.title)}
      <div class="actions"><button data-act="editResource" data-id="${esc(id)}">Düzenle</button>
      <button data-act="archiveResource" data-id="${esc(id)}">${r.archived ? 'Arşivden çıkar' : 'Arşivle'}</button>
      <button data-act="deleteResource" data-id="${esc(id)}">Sil</button></div>`;
  });
}

Pages.resources = () => {
  const f = UI.res, all = resources(), q = f.q.toLocaleLowerCase('tr');
  const list = all.filter(r => !!r.archived === (f.type === 'archived')
    && (!f.type || f.type === 'archived' || r.type === f.type)
    && (!f.subject || r.subjectId === f.subject || r.topicIds?.some(id => topic(id)?.subjectId === f.subject))
    && (!f.tag || r.tags?.includes(f.tag)) && (!f.category || r.category === f.category)
    && (!q || [r.title, r.desc, r.text, r.url].some(v => String(v || '').toLocaleLowerCase('tr').includes(q))));
  const sel = (key, options) => `<select data-act="resFilter" data-key="${key}">${options.map(([v, l]) => `<option value="${esc(v)}" ${f[key] === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  return `<div class="row"><button class="primary" data-act="newResource">+ Kaynak</button>
      <input data-act="resFilter" data-key="q" value="${esc(f.q)}" placeholder="Kaynak ara (Enter)">
      ${sel('type', [['', 'Tüm türler'], ...Object.entries(RES_TYPES), ['archived', 'Arşiv']])}
      ${sel('subject', [['', 'Tüm dersler'], ...subjectOptions().slice(1)])}
      ${sel('category', [['', 'Tüm kategoriler'], ...unique(all.map(r => r.category)).map(x => [x, x])])}
      ${sel('tag', [['', 'Tüm etiketler'], ...unique(all.flatMap(r => r.tags || [])).map(x => [x, x])])}</div>
    <section>${quickInput('resource', 'bağlantı yapıştır veya not yaz')}${list.map(resourceRow).join('') || '<p class="muted">Kaynak yok.</p>'}</section>`;
};

Object.assign(Actions, {
  newResource: d => resourceForm(null, {
    topicIds: d.topic ? [d.topic] : [], taskIds: d.task ? [d.task] : [], eventIds: d.event ? [d.event] : [],
    subjectId: topic(d.topic)?.subjectId || S.tasks.get(d.task)?.subjectId || '',
  }),
  editResource: d => resourceForm(S.resources.get(d.id)),
  openResource: d => { UI.res.playing = null; resourcePanel(d.id); },
  openFile: d => openFile(d.id),
  play: d => { UI.res.playing = d.id; },
  resFilter: (d, el) => { UI.res[d.key] = el.value; },
  linkResource: d => {
    const field = d.key + 's'; // taskIds, topicIds, eventIds
    const list = resources().filter(r => !r.archived);
    if (!list.length) return toast('Kütüphanede henüz kaynak yok.');
    form('Kütüphaneden bağla', [{ name: 'ids', label: 'Kaynaklar', type: 'checklist', options: list.map(r => [r.id, r.title]), value: list.filter(r => r[field]?.includes(d.id)).map(r => r.id) }], async ({ ids }) => {
      for (const r of list) {
        const has = r[field]?.includes(d.id);
        if (has !== ids.includes(r.id)) await DB.put('resources', { ...r, [field]: has ? r[field].filter(x => x !== d.id) : [...(r[field] || []), d.id] });
      }
    });
  },
  archiveResource: d => DB.put('resources', { ...S.resources.get(d.id), archived: !S.resources.get(d.id).archived }),
  deleteResource: async d => {
    const r = S.resources.get(d.id);
    if (!confirm(`“${r.title}” kalıcı olarak silinsin mi?${r.fileId ? ' Yüklenen dosya da silinir.' : ''}`)) return;
    if (r.fileId) await DB.del('files', r.fileId);
    await DB.del('resources', r.id);
  },
});
