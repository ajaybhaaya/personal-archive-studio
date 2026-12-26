const CACHE_NAME = 'personal-archive-studio-v1.2.0';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/supabase-config.js',
  '/dist/home.min.css',
  '/dist/home.min.js',
  '/dist/books.min.css',
  '/dist/books.min.js',
  '/dist/mobile.min.css',
  '/dist/mobile.min.js',
  '/intro-splash.css',
  '/intro-splash.js',
  '/dist/app.min.js',
  '/dist/auth.min.js',
  '/assets/app-icon-192.png',
  '/assets/app-icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Skip dynamic API routes, version checks, and audio range requests
  if (url.pathname.includes('/rest/') || url.pathname.includes('/functions/') || url.pathname === '/version.json') return;
  if (event.request.headers.get('range')) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(() => {});
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => {
          if (cached) return cached;
          if (event.request.mode === 'navigate') {
            return caches.match('/index.html').then((idx) => idx || caches.match('/'));
          }
          return undefined;
        })
      )
  );
});
