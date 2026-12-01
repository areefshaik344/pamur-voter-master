const CACHE_NAME = 'pamur-master-v17';

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(['./', 'index.html', 'pamur-index.json']).catch(() => {});
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.map((k) => k !== CACHE_NAME && caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = e.request.url;

  if (e.request.mode === 'navigate' || url.includes('.html') || url.includes('.json') || url.endsWith('/')) {
    e.respondWith(
      fetch(e.request)
        .then((fRes) => {
          if (fRes.status === 200) {
            try {
              const clone = fRes.clone();
              caches.open(CACHE_NAME).then((c) => c.put(e.request, clone).catch(() => {}));
            } catch (err) {}
          }
          return fRes;
        })
        .catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((cached) => {
      return cached || fetch(e.request).then((fRes) => {
        if (fRes.status === 200) {
          try {
            const clone = fRes.clone();
            caches.open(CACHE_NAME).then((c) => c.put(e.request, clone).catch(() => {}));
          } catch (err) {}
        }
        return fRes;
      }).catch(() => null);
    })
  );
});
