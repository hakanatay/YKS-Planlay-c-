// Tekrar Merkezi ve konu tekrarının ekran tarafı.
const GRADES = ['Unuttum', 'Zorlandım', 'Büyük ölçüde hatırladım', 'Çok iyi biliyorum'];
const STUDY_TYPES = { ezber: 'Ezber / bilgi', soru: 'Soru çözme', karma: 'Karma' };

const topicType = t => L.studyType(t, subject(t.subjectId)?.name || '');
const reviewItems = () => topics().map(topic => ({ topic, type: topicType(topic) }));
const reviewQueueNow = () => L.reviewQueue(reviewItems(), today(), settings().reviewCount);
// Takvimde gecikmiş tekrar bugünde görünür.
const reviewsOn = d => topics().filter(t => !t.archived && t.nextReview && (t.nextReview < today() ? today() : t.nextReview) === d);

const gradeButtons = (act, id) => `<div class="actions">${GRADES.map((g, i) => `<button class="small" data-act="${act}" data-id="${esc(id)}" data-grade="${i}">${g}</button>`).join('')}</div>`;

function gradeTopic(id, grade) {
  const t = topic(id), solved = (t.correct || 0) + (t.wrong || 0);
  const own = [...S.cards.values()].filter(c => c.topicId === id && !c.archived && c.lastGrade != null);
  const s = L.schedule(t, grade, today(), {
    type: topicType(t),
    accuracy: solved >= 10 ? (t.correct || 0) / solved : null,
    recall: own.length ? own.filter(c => c.lastGrade >= 2).length / own.length : null,
  });
  const patch = {
    nextReview: s.due, interval: s.interval, streak: s.streak, enrolled: true, suggested: null,
    history: [...(t.history || []), { date: today(), grade }].slice(-30),
  };
  if (grade === 0) patch.status = 'review';
  else if (s.streak >= 3) patch.status = 'learned';
  const before = overlay(id);
  return saveEdit(id, patch).then(() => toast(`Sonraki tekrar: ${fmtDate(s.due)} (${s.interval} gün).`, () => DB.put('edits', before)));
}

const suggestions = () => topics().filter(t => t.suggested && !t.archived);

Pages.review = () => {
  const q = reviewQueueNow();
  const cards = [...S.cards.values()].filter(c => c.review && !c.archived && c.due <= today()).sort((a, b) => a.due.localeCompare(b.due));
  const head = t => `<button class="link grow" data-act="openTopic" data-id="${esc(t.id)}">${esc(t.name)}</button><span class="muted small">${esc(subjectLabel(subject(t.subjectId)))}</span>`;
  const item = x => `<div class="review"><div class="row">${head(x.topic)}<span class="muted small">${STUDY_TYPES[x.type]}${x.topic.nextReview < today() ? ` · <span class="warn">${L.diffDays(x.topic.nextReview, today())} gün gecikti</span>` : ''}</span></div>${gradeButtons('gradeTopic', x.topic.id)}</div>`;
  const enrolled = topics().filter(t => t.nextReview && t.nextReview > today() && !t.archived).sort((a, b) => a.nextReview.localeCompare(b.nextReview));

  return `<div class="row"><label class="inline">Günde tekrar edilecek konu <input type="number" min="1" data-act="reviewCount" value="${settings().reviewCount}"></label>
      <span class="muted">${q.now.length} konu bugün${q.later.length ? `, ${q.later.length} konu bekliyor` : ''}</span></div>
    ${suggestions().length ? `<section><h2>Deneme analizinden öneriler</h2>${suggestions().map(t => `<div class="row">${head(t)}<span class="muted small">${esc(t.suggested.reason)}</span>
      <button class="small" data-act="acceptSuggestion" data-id="${esc(t.id)}">Bugün tekrar et</button><button class="small" data-act="dismissSuggestion" data-id="${esc(t.id)}">Yoksay</button></div>`).join('')}</section>` : ''}
    <section><h2>Bugünkü konu tekrarları</h2>${q.now.map(item).join('') || '<p class="muted">Vadesi gelen konu yok. Bir konunun görevini tamamlayınca veya durumunu “Konu anlatımı tamamlandı” ve sonrası yapınca tekrar sistemine girer.</p>'}
      ${q.later.length ? `<details><summary>Sıradaki ${q.later.length} konu</summary>${q.later.map(item).join('')}</details>` : ''}</section>
    <section><h2>Kart tekrarları (${cards.length})</h2>${cards.length ? cardReview(cards[0]) : '<p class="muted">Vadesi gelen kart yok.</p>'}</section>
    <section><h2>Yaklaşanlar</h2>${enrolled.slice(0, 15).map(t => `<div class="row">${head(t)}<span class="muted small">${fmtDate(t.nextReview)}</span></div>`).join('') || '<p class="muted">Yok.</p>'}</section>`;
};

Object.assign(Actions, {
  gradeTopic: d => gradeTopic(d.id, Number(d.grade)),
  reviewCount: (d, el) => saveSettings({ reviewCount: Math.max(1, Math.round(Number(el.value)) || 3) }),
  acceptSuggestion: d => saveEdit(d.id, { nextReview: today(), enrolled: true }),
  dismissSuggestion: d => saveEdit(d.id, { suggested: null }),
  removeReview: d => saveEdit(d.id, { nextReview: '', enrolled: true, suggested: null }),
});
