const ROOT = new URL('./', self.location.href).href;
const PREFIX = 'fukuoka-flash-anzan-' + encodeURIComponent(new URL(ROOT).pathname) + '-';
const CACHE = PREFIX + 'v15-selected-algrace';
const FILES = ['./', './index.html', './manifest.webmanifest', './pwa.js', './mobile.css',
  './icons/flash-icon-192.png', './icons/flash-icon-512.png', './icons/flash-maskable-512.png', './icons/flash-apple-touch-180.png'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(file => new URL(file, ROOT).href));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(PREFIX) && name !== CACHE).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(ROOT)) return;
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(new URL('./index.html', ROOT).href)) || fetch(request);
    })());
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(request)) || fetch(request);
  })());
});
