// Android uygulaması içinde çalışırken widget'lara veri gönderir (tarayıcıda hiçbir şey yapmaz).
(function (L) {
  // Widget'ın ihtiyaç duyduğu kadarı: seçili koleksiyonun kartları ve açık görevler.
  function widgetSnapshot(tasks, cards, config, colorOf = () => '') {
    const cfg = { mode: 'daily', interval: 60, collection: '', ...config };
    const pick = (o, keys) => Object.fromEntries(keys.map(k => [k, o[k]]));
    return {
      config: pick(cfg, ['mode', 'interval', 'cardId', 'collection']),
      cards: cards.filter(c => !c.archived && (!cfg.collection || c.collection === cfg.collection))
        .sort((a, b) => a.id.localeCompare(b.id)).map(c => pick(L.styled(c, cfg.preset, colorOf(c)), ['id', 'front', 'image', 'color', 'fontSize', 'textColor'])),
      tasks: tasks.filter(L.open).sort((a, b) => a.date.localeCompare(b.date) || a.order - b.order)
        .map(t => ({ ...pick(t, ['title', 'date', 'endDate', 'weekly']), color: colorOf(t) })),
    };
  }
  L.widgetSnapshot = widgetSnapshot;
})(globalThis.L);

if (typeof document !== 'undefined' && window.AndroidBridge) {
  let timer;
  const push = () => AndroidBridge.update(JSON.stringify(L.widgetSnapshot([...S.tasks.values()], [...S.cards.values()], S.meta.get('widget'), x => subjectColor(subject(x.subjectId)))));
  const later = () => { clearTimeout(timer); timer = setTimeout(push, 800); };
  DB.onChange(later);
  globalThis.pushWidgets = later;
}
