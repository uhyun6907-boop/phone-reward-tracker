/* 휴대폰 리워드 트래커 — service worker (상대 경로만 사용) */
const CACHE = 'prt-shell-v9';
const SHELL = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const fromCache = req.mode === 'navigate'
    ? () => caches.match('./index.html').then((r) => r || caches.match('./'))
    : () => caches.match(req, { ignoreSearch: true });
  const cacheKey = req.mode === 'navigate' ? './index.html' : req;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          event.waitUntil(caches.open(CACHE).then((c) => c.put(cacheKey, copy)));
        }
        return res;
      })
      .catch(() => fromCache().then((r) => r || Response.error()))
  );
});
