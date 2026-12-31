/* sw.js: keeps a copy of the app on the phone so it also opens without internet.
   The newest version is always fetched first; the copy is only used when there is no connection. */
const NAME = 'moms-yoga-3';
const FILES = ['./', 'index.html', 'css/app.css', 'img/moves.webp', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  ...['body', 'pose', 'moves', 'muscles', 'guide', 'planner', 'stage', 'pics', 'store', 'ui', 'sound', 'tell', 'today', 'library', 'player', 'progress', 'you', 'app'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('moms-yoga-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(NAME).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
