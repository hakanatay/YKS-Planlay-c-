Pages.settings = () => {
  const sample = [...S.tasks.values()].filter(t => t.sample && !t.manual).length;
  const archived = [...topics(), ...subjects()].filter(x => x.archived);
  return `    <section><h2>Aktif dersler</h2><p class="muted small">Sayısal dışındaki AYT dersleri kapalı gelir. Açmak görev eklemez.</p>
      <div class="checks">${subjects().map(s => `<label class="checkbox"><input type="checkbox" data-act="activeSubject" data-id="${esc(s.id)}" ${s.active ? 'checked' : ''}><span>${esc(subjectLabel(s))}</span></label>`).join('')}</div></section>
    <section><h2>Örnek 16 haftalık plan</h2><p class="muted small">Elle değiştirmediğin ${sample} örnek görev var.</p>
      <div class="row"><button data-act="removeSample" ${sample ? '' : 'disabled'}>Örnek planı sil</button><button data-act="autoPlan">Otomatik planla</button></div></section>
    ${appSettings()}
    <section><h2>Veriler</h2><p class="muted small">Veriler yalnız bu tarayıcıda (IndexedDB) durur. Düzenli yedek al.</p>
      <div class="row"><button data-act="export">Yedek indir (JSON)</button>
      <label class="button">Yedekten geri yükle<input type="file" accept=".json,application/json" data-act="import" hidden></label>
      <button data-act="reset">Tüm verileri sıfırla</button></div></section>
    <section><h2>Arşiv (ders / konu)</h2>${archived.map(x => `<div class="leaf">${esc(x.name)} <button class="small" data-act="unarchive" data-id="${esc(x.id)}">Geri getir</button></div>`).join('') || '<p class="muted">Boş. Arşivlenen görevler Görevler sayfasında “Arşiv” filtresinde.</p>'}</section>`;
};

const removableSample = () => [...S.tasks.values()].filter(t => t.sample && !t.manual).map(t => t.id);

Object.assign(Actions, {
  activeSubject: (d, el) => saveEdit(d.id, { active: el.checked }),
  unarchive: d => {
    const store = S.topics.has(d.id) ? 'topics' : 'subjects';
    return S[store].get(d.id).source === 'seed' || store === 'subjects' ? saveEdit(d.id, { archived: false }) : DB.put(store, { ...S[store].get(d.id), archived: false });
  },
  removeSample: () => {
    const ids = removableSample();
    if (confirm(`${ids.length} örnek görev silinecek. Elle değiştirdiklerin ve kendi görevlerin kalır.`)) return DB.del('tasks', ...ids);
  },
  export: async () => {
    const name = `yks-planner-yedek-${today()}.json`;
    await DB.put('meta', { id: 'backup', date: today() });
    if (window.AndroidBridge) return AndroidBridge.save(name, 'application/json', JSON.stringify(await DB.exportData()), false);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(await DB.exportData())], { type: 'application/json' }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
  import: async (d, el) => {
    const file = el.files[0];
    if (!file) return;
    const stores = L.checkBackup(JSON.parse(await file.text()));
    if (!confirm(`Mevcut TÜM veriler bu yedekle değiştirilecek (${stores.tasks.length} görev). Emin misin?`)) return;
    await DB.replaceAll(stores);
    toast('Yedek geri yüklendi.');
  },
  reset: async () => {
    if (!confirm('Tüm görev, not, özel ders/konu ve ayarların KALICI olarak silinecek. Önce yedek almanı öneririm. Devam edilsin mi?')) return;
    await DB.reset();
    closePanel();
    toast('Veriler sıfırlandı.');
  },
});

start();
