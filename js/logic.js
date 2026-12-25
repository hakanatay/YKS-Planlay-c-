// DOM'suz saf mantık (node ile test edilir).
(function (g) {
  const uid = () => crypto.randomUUID();
  // Tarihler her yerde yerel 'YYYY-MM-DD' metni.
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const weekStart = s => addDays(s, -((parse(s).getDay() + 6) % 7));

  const open = t => !t.archived && t.status !== 'done' && t.status !== 'skipped';
  const counted = t => !t.archived && t.status !== 'skipped';
  const minutes = list => list.reduce((a, t) => a + (+t.est || 0), 0);

  function splitTask(t, first) {
    const total = +t.est || 0;
    first = Math.round(first);
    if (!(first > 0 && first < total)) return null;
    const base = t.title.replace(/ \(\d\/\d\)$/, '');
    return [
      { ...t, est: first, title: base + ' (1/2)', manual: true },
      { ...t, id: uid(), est: total - first, actual: 0, title: base + ' (2/2)', status: 'todo', doneAt: null, manual: true },
    ];
  }

  // İçe aktarılan yedeği doğrular; geçersizse hata fırlatır.
  const STORES = ['subjects', 'topics', 'dist', 'edits', 'tasks', 'events', 'routines', 'cards', 'trials', 'resources', 'files', 'meta'];
  function checkBackup(data) {
    if (!data || data.app !== 'yks-planner' || !data.stores) throw new Error('Bu dosya bir YKS Planner yedeği değil.');
    for (const name of ['routines', 'cards', 'trials', 'resources', 'files']) data.stores[name] ||= []; // eski yedekler
    for (const name of STORES) {
      const rows = data.stores[name];
      if (!Array.isArray(rows) || rows.some(r => !r || typeof r.id !== 'string')) throw new Error(`Yedek bozuk: "${name}".`);
    }
    // Dosya içeriği yalnız gömülü data: adresi olabilir (uzaktan indirme yapılmaz).
    if (data.stores.files.some(f => typeof f.data !== 'string' || !f.data.startsWith('data:'))) throw new Error('Yedek bozuk: "files".');
    return data.stores;
  }

  const safeUrl = url => /^https?:\/\/\S+$/i.test(url || '');

  // YouTube bağlantısını çözer; değilse null.
  function youtube(url) {
    let u;
    try { u = new URL(url); } catch { return null; }
    if (!safeUrl(url) || !/^((www|m|music)\.)?youtube\.com$|^youtu\.be$/.test(u.hostname)) return null;
    const id = v => /^[\w-]+$/.test(v || '') ? v : '';
    const video = id(u.hostname === 'youtu.be' ? u.pathname.slice(1) : u.searchParams.get('v') || u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1]);
    const list = id(u.searchParams.get('list'));
    if (!video && !list) return null;
    const base = 'https://www.youtube-nocookie.com/embed/';
    return {
      type: list && (!video || u.pathname === '/playlist') ? 'playlist' : 'video',
      embed: video ? base + video + (list ? '?list=' + list : '') : base + 'videoseries?list=' + list,
      thumb: video ? `https://i.ytimg.com/vi/${video}/hqdefault.jpg` : '',
    };
  }

  g.L = { uid, iso, parse, addDays, weekStart, open, counted, minutes, splitTask, safeUrl, youtube, checkBackup, STORES };
})(globalThis);
