/**
 * Keeps a copy of the app on the device, so that it opens without internet.
 * The build fills in FILES and VERSION. A new version is fetched in the background and used the next time the app opens.
 */
const PREFIX = 'mybodyhurts-',
  CACHE = PREFIX + '__VERSION__',
  FILES = '__FILES__';

self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  ),
);

// Other pages may share this address, so only the app's own old copies are deleted.
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    caches
      .open(CACHE)
      .then((c) => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }))
      .then((hit) => hit || fetch(e.request)),
  );
});
