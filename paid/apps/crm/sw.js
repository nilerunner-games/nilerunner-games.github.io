/* كاش التطبيق — بيشتغل أوفلاين بعد أول فتح، والنسخة الجديدة بتظهر شريط تحديث */
const CACHE = 'fz-crm-v3';
const ASSETS = [
  './', './index.html', './styles.css', '/shared/vault-core.js', '/shared/secure.js', '/shared/secure.css', './app.js', './update.js', './theme.js',
  './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png',
  './icon-maskable-512.png', './favicon-32.png', './version.json'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) =>
    Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
  ).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (url.pathname.endsWith('/version.json')) {
    e.respondWith(fetch(req).catch(() => caches.match(req)));
    return;
  }
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match('./index.html')).then((r) => r || Response.error()))
  );
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
