Pages.dashboard = () => {
  const now = today(), all = tasks();
  const day = onDay(all, now), week = weekTopics(all, now);
  const late = all.filter(t => L.open(t) && (t.endDate || t.date) < now);
  const practice = week.filter(t => t.kind === 'practice'), study = week.filter(t => t.kind !== 'practice');
  const upcoming = events().filter(e => e.date >= now);
  const reviews = topics().filter(t => !t.archived && t.nextReview && t.nextReview <= L.addDays(now, 7)).sort((a, b) => a.nextReview.localeCompare(b.nextReview));
  const left = d => Math.round((L.parse(d) - L.parse(now)) / 864e5);
  const evList = list => list.slice(0, 6).map(e => `<div class="leaf"><button class="link" data-act="editEvent" data-id="${esc(e.id)}">${esc(e.title)}</button>
    <span class="muted small grow">${fmtDate(e.date)} · ${left(e.date) ? left(e.date) + ' gün' : 'bugün'}</span>${delButton('deleteEvent', e.id)}</div>`).join('') || '<p class="muted">Yok.</p>';
  // Boş bölümler yer kaplamasın.
  const box = (title, html) => html ? `<section><h2>${title}</h2>${html}</section>` : '';
  const stat = (label, value, extra = '') => `<div class="card stat"><span class="muted small">${label}</span><b>${value}</b>${extra}</div>`;

  return `<p class="muted">${fmtDate(now, { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' })}</p>
    <div class="stats">
      ${stat('Bugünkü görevler', doneOf(day))}
      ${stat('Bu haftanın konuları', doneOf(study))}
      ${stat('Bu haftanın soru çözümü', doneOf(practice))}
      ${stat('Gecikmiş görev', late.length)}
    </div>
    ${reminderSection()}
    <div class="cols">
      <section><h2>Bugün</h2>${taskList(day, { date: false }, 'Bugün için günlük görev yok.')}${quickInput('task', 'bugüne görev')}</section>
      <section><h2>Bu haftanın konuları</h2>${taskList(study, {}, 'Bu hafta konu görevi yok.')}${quickInput('weekly', 'haftalık görev')}</section>
      ${box('Bu haftanın konu soru çözümü', practice.length && taskList(practice, { date: false }))}
      ${box('Gecikmiş görevler', late.length && taskList(late.slice(0, 8)) + (late.length > 8 ? '<button data-act="go" data-page="tasks">Tümünü gör</button>' : ''))}
      <section><h2>Önemli tarihler</h2>${evList(upcoming.filter(e => e.type !== 'trial'))}<button class="small" data-act="newEvent">+ Tarih ekle</button></section>
      ${box('Yaklaşan denemeler', upcoming.some(e => e.type === 'trial') && evList(upcoming.filter(e => e.type === 'trial')))}
      ${box('Son eklenen kaynaklar', resources().filter(r => !r.archived).slice(0, 4).map(resourceRow).join(''))}
      ${box('Önemli hap bilgiler', cards().filter(c => c.important && !c.archived).slice(0, 4).map(c => `<div class="leaf"><button class="link" data-act="openCard" data-id="${esc(c.id)}">${esc(c.front || '(görsel)')}</button></div>`).join(''))}
      ${box('Yaklaşan tekrarlar (7 gün)', reviews.map(t => `<div class="leaf"><button class="link" data-act="openTopic" data-id="${esc(t.id)}">${esc(t.name)}</button> <span class="muted small">${fmtDate(t.nextReview)}</span></div>`).join(''))}
    </div>`;
};
