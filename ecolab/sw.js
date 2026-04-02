// Rural Ecolab — Service Worker
// Cache-first strategy for all app assets

const CACHE_NAME = 'ecolab-contabilidad-v1.0.0';

const ASSETS_PRECACHE = [
  '/ecolab/',
  '/ecolab/index.html',
  '/ecolab/importar.html',
  '/ecolab/pyg.html',
  '/ecolab/balance.html',
  '/ecolab/cashflow.html',
  '/ecolab/previsiones.html',
  '/ecolab/desviaciones.html',
  '/ecolab/informes.html',
  '/ecolab/css/base.css',
  '/ecolab/css/dashboard.css',
  '/ecolab/css/print.css',
  '/ecolab/js/core/db.js',
  '/ecolab/js/core/router.js',
  '/ecolab/js/data/pgc.js',
  '/ecolab/js/data/parser.js',
  '/ecolab/js/data/pdf-reader.js',
  '/ecolab/js/analytics/kpis.js',
  '/ecolab/js/analytics/ratios.js',
  '/ecolab/js/analytics/cashflow.js',
  '/ecolab/js/analytics/forecast.js',
  '/ecolab/js/analytics/variance.js',
  '/ecolab/js/analytics/benchmarks.js',
  '/ecolab/js/ui/charts.js',
  '/ecolab/js/ui/tables.js',
  '/ecolab/js/ui/export.js',
  '/ecolab/manifest.json',
];

// Install: precache all app assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(ASSETS_PRECACHE);
    }).then(() => self.skipWaiting())
  );
});

// Activate: clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames
          .filter(name => name !== CACHE_NAME)
          .map(name => caches.delete(name))
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch: cache-first for app assets, network-first for CDN libraries
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Skip non-GET requests
  if (event.request.method !== 'GET') return;

  // Skip cross-origin CDN requests (Chart.js, SheetJS, etc.) — let them use their own cache
  if (url.origin !== self.location.origin) {
    event.respondWith(fetch(event.request).catch(() => new Response('', { status: 503 })));
    return;
  }

  // Cache-first for app assets
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;

      return fetch(event.request).then(response => {
        // Only cache successful responses from same origin
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }

        const responseToCache = response.clone();
        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, responseToCache);
        });

        return response;
      }).catch(() => {
        // Offline fallback: return index.html for navigation requests
        if (event.request.mode === 'navigate') {
          return caches.match('/ecolab/index.html');
        }
        return new Response('Sin conexión', { status: 503 });
      });
    })
  );
});

// Message: force update
self.addEventListener('message', event => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
});
