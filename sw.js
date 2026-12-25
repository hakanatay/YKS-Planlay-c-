// Çevrimdışı kullanım: önce ağ (güncellemeler hemen gelsin), ağ yoksa önbellek.
const CACHE = 'yks-v4';
const FILES = ['./', 'index.html', 'style.css', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/seed.js', 'js/logic.js', 'js/planner.js', 'js/review-engine.js', 'js/database.js', 'js/app.js', 'js/tasks.js',
  'js/topics.js', 'js/calendar.js', 'js/dashboard.js', 'js/routines.js', 'js/review.js', 'js/flashcards.js',
  'js/exams.js', 'js/resources.js', 'js/weak.js', 'js/knowledge.js', 'js/summaries-math.js', 'js/summaries-fen.js', 'js/summaries-soz.js', 'js/summaries.js', 'js/summaries-fizik.js', 'js/summaries-tarih.js', 'js/figures.js', 'js/examples-math.js', 'js/examples-fizik.js', 'js/past.js', 'js/notifications.js', 'js/quick.js', 'js/android.js', 'js/settings.js'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' })
    .then(res => {
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
      return res;
    })
    .catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error()));
});

// İleride eklenecek sunuculu Web Push için giriş noktası: { title, body, page }.
self.addEventListener('push', e => {
  const d = e.data?.json() || {};
  e.waitUntil(self.registration.showNotification(d.title || 'YKS Planner', { body: d.body, icon: 'icons/icon-192.png', data: { page: d.page } }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL('index.html#' + (e.notification.data?.page || 'dashboard'), self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(list => list[0] ? list[0].navigate(url).then(c => (c || list[0]).focus()) : self.clients.openWindow(url)));
});
