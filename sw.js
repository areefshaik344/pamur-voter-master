const CACHE_NAME = 'pamur-master-v11';

self.addEventListener('install', (e) => {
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

  // Network-First for JSON index and phones to guarantee freshest live counts
  if (url.includes('.json')) {
    e.respondWith(
      fetch(e.request)
        .then((fRes) => {
          if (fRes.status === 200) {
            const clone = fRes.clone();
            caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
          }
          return fRes;
        })
        .catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
    return;
  }

  // Stale-while-revalidate for HTML and assets
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((res) => {
      const fetchPromise = fetch(e.request).then((fRes) => {
        if (fRes.status === 200) {
          const clone = fRes.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        }
        return fRes;
      }).catch(() => null);

      return res || fetchPromise;
    })
  );
});
