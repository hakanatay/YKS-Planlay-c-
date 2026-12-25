// Yerinde ekleme: kutuya yaz, Enter'a bas; pencere açılmaz. Ayrıntı sonradan ⋯ / Düzenle ile girilir.
const quickInput = (kind, label, data = {}) => `<input class="quick" data-add="${kind}" ${['task', 'weekly'].includes(kind) ? 'list="suggest" autocomplete="off"' : ''} ${Object.entries(data).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')} placeholder="+ ${label}" aria-label="${label}" enterkeyhint="done">`;
const delButton = (act, id) => `<button class="x" data-act="${act}" data-id="${esc(id)}" aria-label="Sil" title="Sil">✕</button>`;

const newQuickTask = (title, date, weekly) => {
  const t = topicByLabel(title); // öneriden seçildiyse ders ve konu bağlanır
  return saveTask({ id: L.uid(), title, date, weekly, subjectId: t?.subjectId || '', topicId: t?.id || '', kind: 'study', est: 0, actual: 0, priority: 2, status: 'todo', tags: [], order: nextOrder() }, {});
};

const QUICK = {
  task: (text, d) => newQuickTask(text, d.date || today(), false),
  weekly: (text, d) => newQuickTask(text, d.date || today(), true),
  event: (text, d) => DB.put('events', { id: L.uid(), title: text, date: d.date, type: 'personal' }),
  routine: text => DB.put('routines', { id: L.uid(), title: text, freq: 'daily', kind: 'practice', est: 0, priority: 2, start: today() }),
  topic: (text, d) => DB.put('topics', { id: L.uid(), subjectId: d.subject, parentId: null, name: text, priority: 2, source: 'user', order: nextOrder() }),
  card: text => DB.put('cards', { id: L.uid(), type: 'info', front: text, color: '#ffffff', fontSize: 14, review: false, interval: 0, streak: 0, due: today() }),
  // Bağlantıysa web/YouTube kaynağı, değilse metin notu.
  resource: async text => {
    const url = /^(https?:\/\/|www\.)\S+$/i.test(text) ? text.replace(/^www\./i, 'https://www.') : '';
    const yt = url && L.youtube(url);
    let title = text.slice(0, 80);
    if (yt) try { title = (await youtubeInfo(url)).title || title; } catch { /* çevrimdışı: bağlantı başlık olur */ }
    return DB.put('resources', { id: L.uid(), type: yt ? yt.type : url ? 'web' : 'note', title, url, text: url ? '' : text, thumb: yt ? yt.thumb : '', tags: [], topicIds: [], taskIds: [], eventIds: [] });
  },
};

document.addEventListener('keydown', async e => {
  const el = e.target;
  if (e.key !== 'Enter' || e.isComposing || !el.matches?.('input[data-add]')) return;
  e.preventDefault();
  const text = el.value.trim();
  if (!text) return;
  const data = { ...el.dataset }, scope = el.closest('#panel') ? '#panel' : '#main';
  el.value = '';
  try {
    await QUICK[data.add](text, data);
    await refresh();
    // Art arda giriş için aynı kutuya dön.
    [...document.querySelectorAll(`${scope} input[data-add]`)].find(i => Object.entries(data).every(([k, v]) => i.dataset[k] === v))?.focus();
  } catch (err) {
    console.error(err);
    el.value = text;
    toast('Eklenemedi: ' + err.message);
  }
});
