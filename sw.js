const root = self.registration.scope;
const page = new URL('index.html', root).href;
const store = 'pachisi-offline-v1';

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(store);
    await cache.add(new Request(page, {cache: 'reload'}));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  url.search = '';
  if (event.request.mode !== 'navigate' || ![root, page].includes(url.href)) return;
  const update = fetch(event.request).then(async response => {
    if (response.ok) {
      const cache = await caches.open(store);
      await cache.put(page, response.clone());
    }
    return response;
  });
  event.waitUntil(update.catch(() => {}));
  event.respondWith(caches.open(store).then(async cache => (await cache.match(page)) || update));
});
