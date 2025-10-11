const CACHE_NAME = 'cartas-pendientes-v1.0.0';
const CACHE_VERSION = '1.0.0';

// Archivos esenciales para cache
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/escribir.html',
  '/destino.html',
  '/liberar.html',
  '/muro.html',
  '/css/style.css',
  '/js/app.js',
  '/js/navigation.js',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/favicon.svg'
];

// Instalar Service Worker
self.addEventListener('install', (event) => {
  console.log('🚀 Service Worker instalando...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('📦 Cacheando archivos esenciales');
        return cache.addAll(CORE_ASSETS);
      })
      .then(() => self.skipWaiting()) // Activar inmediatamente
  );
});

// Activar Service Worker
self.addEventListener('activate', (event) => {
  console.log('✅ Service Worker activando...');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME) {
              console.log('🗑️ Borrando cache antiguo:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => self.clients.claim()) // Tomar control inmediatamente
  );
});

// Estrategia de Fetch: Cache First con Network Fallback
self.addEventListener('fetch', (event) => {
  // Solo cachear GET requests
  if (event.request.method !== 'GET') return;
  
  // Ignorar requests externos
  if (!event.request.url.startsWith(self.location.origin)) return;
  
  event.respondWith(
    caches.match(event.request)
      .then((cachedResponse) => {
        // Si está en cache, devolverlo
        if (cachedResponse) {
          console.log('📦 Desde cache:', event.request.url);
          
          // Actualizar en background (stale-while-revalidate)
          fetch(event.request)
            .then((networkResponse) => {
              if (networkResponse && networkResponse.status === 200) {
                caches.open(CACHE_NAME)
                  .then((cache) => cache.put(event.request, networkResponse));
              }
            })
            .catch(() => {}); // Ignorar errores de network
          
          return cachedResponse;
        }
        
        // Si no está en cache, ir a la red
        console.log('🌐 Desde red:', event.request.url);
        return fetch(event.request)
          .then((networkResponse) => {
            // Cachear la respuesta si es exitosa
            if (networkResponse && networkResponse.status === 200) {
              const responseToCache = networkResponse.clone();
              caches.open(CACHE_NAME)
                .then((cache) => {
                  cache.put(event.request, responseToCache);
                });
            }
            return networkResponse;
          })
          .catch(() => {
            // Si falla todo, mostrar página offline personalizada
            if (event.request.mode === 'navigate') {
              return caches.match('/index.html');
            }
          });
      })
  );
});

// Mensaje desde app
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data && event.data.type === 'CACHE_VERSION') {
    event.ports[0].postMessage({ version: CACHE_VERSION });
  }
});

console.log('🚀 Cartas Pendientes Service Worker v' + CACHE_VERSION);
