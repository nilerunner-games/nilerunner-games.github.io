const CACHE = 'fonebar-v3';
const SHELL = ['./', './index.html', './styles.css', './app.js', './icon-192.png', './icon-512.png', './manifest.webmanifest', './icons/gmail.png', './icons/whatsapp.png', './icons/youtube.png', './icons/appstore.png', './icons/play.png', './icons/maps.png', './icons/wikipedia.png', './icons/x.png', './icons/reddit.png', './icons/translate.png', './icons/instagram.png', './icons/tiktok.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => { const c = res.clone(); caches.open(CACHE).then((x) => x.put(req, c)); return res; }).catch(() => caches.match('./index.html'))));
});
