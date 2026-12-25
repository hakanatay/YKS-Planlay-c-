// Tekrar aralığı, deneme neti ve widget kartı seçimi: DOM'suz saf mantık (planner.js'ten sonra).
(function (L) {
  const LADDER = [1, 3, 7, 14, 30, 60, 120];
  const STUDIED = ['lectured', 'practicing', 'learned', 'review'];

  const studyType = (topic, subjectName) => topic.studyType
    || (/Matematik|Geometri|Fizik/.test(subjectName) ? 'soru' : /Kimya|Biyoloji|Türkçe/.test(subjectName) ? 'karma' : 'ezber');

  // grade: 0 unuttum, 1 zorlandım, 2 büyük ölçüde hatırladım, 3 çok iyi.
  // accuracy: soru başarı oranı (0–1); recall: konunun kartlarında hatırlama oranı (0–1). Yoksa null.
  function schedule({ interval = 0, streak = 0 }, grade, today, { type = 'karma', accuracy = null, recall = null } = {}) {
    let next;
    if (grade <= 0) { next = 1; streak = 0; }
    else if (grade === 1) { next = Math.max(1, Math.round(interval * 0.6)); streak = 0; }
    else {
      const above = LADDER.filter(x => x > interval);
      next = above[grade === 3 ? 1 : 0] || above[0] || Math.round(interval * 1.5);
      streak++;
      if (type !== 'ezber' && accuracy != null) next *= accuracy < 0.6 ? 0.5 : accuracy >= 0.85 ? 1.3 : 1;
      if (type !== 'soru' && recall != null && recall < 0.5) next *= 0.5;
      // Üst üste 4 başarı: günlük plandan çıkar, seyrek kontrol tekrarı.
      if (streak >= 4) next = Math.max(next, 60);
      next = Math.max(1, Math.round(next));
    }
    return { interval: next, streak, due: L.addDays(today, next) };
  }

  // Çalışılmış ama henüz tekrar sistemine girmemiş konular. Bir kez girer (enrolled).
  function enroll(topics, tasks, today) {
    const studied = new Map();
    for (const t of tasks) if (t.topicId && t.status === 'done' && (t.kind || 'study') === 'study') studied.set(t.topicId, t.doneAt || today);
    return topics.filter(t => !t.enrolled && !t.archived && (studied.has(t.id) || STUDIED.includes(t.status))).map(t => {
      const due = t.nextReview || [L.addDays(studied.get(t.id) || today, 1), today].sort().pop();
      return { id: t.id, patch: { enrolled: true, nextReview: due, interval: 1, streak: 0 } };
    });
  }

  // Vadesi gelenleri önceliklendirir; günlük sayıya sığanlar "bugün", kalanı "bekleyen".
  function reviewQueue(items, today, count) {
    const score = x => (x.topic.suggested ? 100 : 0) + L.diffDays(x.topic.nextReview, today) * 2
      + ({ 0: 20, 1: 10 }[x.topic.history?.at(-1)?.grade] || 0) + (x.topic.priority || 2) * 3;
    const due = items.filter(x => x.topic.nextReview && x.topic.nextReview <= today && !x.topic.archived)
      .sort((a, b) => score(b) - score(a));
    return { now: due.slice(0, count), later: due.slice(count) };
  }

  const net = ({ d = 0, y = 0 }) => d - y / 4;
  const trialNet = trial => Object.values(trial.results || {}).reduce((a, r) => a + net(r), 0);

  function widgetCard(cards, config, now = new Date(), random = Math.random) {
    let list = cards.filter(c => !c.archived);
    if (config.collection) list = list.filter(c => c.collection === config.collection);
    if (!list.length) return null;
    list = [...list].sort((a, b) => a.id.localeCompare(b.id));
    if (config.mode === 'pinned') return list.find(c => c.id === config.cardId) || list[0];
    if (config.mode === 'random') return list[Math.floor(random() * list.length)];
    const local = now.getTime() - now.getTimezoneOffset() * 6e4;
    const span = config.mode === 'interval' ? Math.max(1, config.interval || 60) * 6e4 : 864e5;
    return list[Math.floor(local / span) % list.length];
  }

  // Ders adına göre sabit renk ve kısa ad: TYT ile AYT aynı renktedir. Renkler beyaz yazıyla okunacak koyulukta.
  const SUBJECTS = {
    'Türkçe': ['#dc2626', 'Türkçe'], 'Edebiyat': ['#dc2626', 'Edeb'], 'Matematik': ['#1d4ed8', 'Mat'], 'Geometri': ['#7c3aed', 'Geo'],
    'Fizik': ['#0e7490', 'Fizik'], 'Kimya': ['#c2410c', 'Kimya'], 'Biyoloji': ['#15803d', 'Biyo'], 'Tarih': ['#854d27', 'Tarih'],
    'Coğrafya': ['#a16207', 'Coğ'], 'Felsefe': ['#be185d', 'Felsefe'], 'Felsefe Grubu': ['#be185d', 'Felsefe'], 'Din Kültürü': ['#475569', 'Din'],
  };
  // Kart ve widget için hazır görünümler. color boşsa dersin rengi kullanılır.
  const PRESETS = {
    plain: { name: 'Sade', color: '#ffffff', fontSize: 14 },
    note: { name: 'Sarı not', color: '#fde68a', fontSize: 15 },
    night: { name: 'Gece', color: '#111827', fontSize: 15 },
    subject: { name: 'Ders rengi', color: '', fontSize: 16 },
    big: { name: 'Büyük yazı', color: '#ffffff', fontSize: 22 },
  };
  // Zemin koyuysa beyaz, açıksa koyu yazı.
  const ink = bg => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(String(bg).slice(i, i + 2), 16));
    return r * .299 + g * .587 + b * .114 < 150 ? '#ffffff' : '#1f2328';
  };
  function styled(card, preset, subjectColor) {
    const p = PRESETS[preset];
    const color = p ? p.color || subjectColor || '#475569' : /^#[0-9a-f]{6}$/i.test(card.color) ? card.color : '#ffffff';
    return { ...card, color, fontSize: p ? p.fontSize : +card.fontSize || 14, textColor: ink(color) };
  }

  // ÖSYM 2027 sınav takvimi.
  const YKS = '2027-06-19', FINISH = '2027-04-30';
  const DATES = [
    ['msu-2027', 'exam', '2027-03-20', 'MSÜ sınavı'], ['tyt-2027', 'exam', '2027-06-19', 'YKS 1. oturum (TYT)'], ['ayt-2027', 'exam', '2027-06-20', 'YKS 2. oturum (AYT)'],
    ['msu-basvuru-2027', 'deadline', '2027-02-10', 'MSÜ son başvuru'], ['yks-basvuru-2027', 'deadline', '2027-03-02', 'YKS son başvuru'],
  ];
  // Deneme takvimi: TYT konuları bitene dek cumartesi; sonra 3 günde bir TYT; 15 Mart'tan itibaren 3 günde bir AYT;
  // nisandan sınava kadar bir gün TYT, bir gün AYT.
  const TRIAL_IDS = ['trial-tyt', 'trial-tyt-3', 'trial-ayt', 'trial-tyt-nisan', 'trial-ayt-nisan', 'trial-tyt-2', 'trial-ayt-2'];
  const trialRoutines = (today, tytDone = '2027-02-15') => {
    const next = new Date(tytDone + 'T12:00:00');
    next.setDate(next.getDate() + 1);
    return [
      ['trial-tyt', 'TYT denemesi', { freq: 'weekdays', days: [6] }, '2027-01-02', tytDone],
      ['trial-tyt-3', 'TYT denemesi', { freq: 'every', n: 3 }, L.iso(next), '2027-03-31'],
      ['trial-ayt', 'AYT denemesi', { freq: 'every', n: 3 }, '2027-03-15', '2027-03-31'],
      ['trial-tyt-nisan', 'TYT denemesi', { freq: 'every', n: 2 }, '2027-04-01', '2027-06-18'],
      ['trial-ayt-nisan', 'AYT denemesi', { freq: 'every', n: 2 }, '2027-04-02', '2027-06-18'],
    ].map(([id, title, when, start, end]) => ({ id, title, ...when, kind: 'trial', est: 0, priority: 2, start, end }))
      .concat({ id: 'trial-analiz', title: 'Deneme analizi', freq: 'after', after: 'trial', kind: 'analysis', est: 0, priority: 2, start: today });
  };

  // Ortak görev filtresi.
  function matches(t, f, subject) {
    const kind = t.kind || 'study';
    return (!f.exam || subject?.exam === f.exam) && (!f.subject || t.subjectId === f.subject) && (!f.kind || kind === f.kind)
      && (!f.done || (f.done === 'done') === (t.status === 'done'))
      && (!f.q || t.title.toLocaleLowerCase('tr').includes(f.q.toLocaleLowerCase('tr')));
  }

  Object.assign(L, { YKS, FINISH, DATES, TRIAL_IDS, trialRoutines, matches, SUBJECTS, PRESETS, ink, styled, studyType, schedule, enroll, reviewQueue, net, trialNet, widgetCard });
})(globalThis.L);
