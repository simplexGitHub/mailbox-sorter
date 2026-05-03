// Service worker for Mailbox Sorter PWA
// Strategy: cache-first for app shell, network-first for everything else

const CACHE_NAME = 'mailbox-sorter-v1';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  // Tesseract is loaded from CDN; cache it on first request via the fetch handler below
];

// Install: cache the app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

// Activate: clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// Fetch handler: cache-first for known shell, network-first for API calls
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Never cache API calls — they need fresh responses every time
  if (
    url.hostname === 'api.anthropic.com' ||
    url.hostname === 'vision.googleapis.com'
  ) {
    return; // Let the request go through normally
  }

  // For everything else: try cache, fall back to network, then cache the network response
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        // Cache successful GETs of static assets (Tesseract scripts, language files)
        if (
          event.request.method === 'GET' &&
          response.ok &&
          (url.hostname === 'cdnjs.cloudflare.com' ||
           url.origin === self.location.origin)
        ) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => {
        // Last resort: return cached index for navigation requests when offline
        if (event.request.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});
