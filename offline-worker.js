// Only cache the fallback. Live pages, assets and HTTP errors pass through unchanged.
const cacheName = 'eg-offline-v1';
const fallback = '/offline.html';

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.add(new Request(fallback, {cache: 'reload'}))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.mode !== 'navigate' || request.method !== 'GET' ||
      new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(request).catch(async error => {
    const page = await caches.match(fallback, {cacheName});
    if (!page) throw error;
    return page;
  }));
});
