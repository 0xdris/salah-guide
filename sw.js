// Service worker for Salah Guide.
// Why: bump CACHE whenever any file changes, so visitors get the new version
// instead of the old copy stored on their device.
const CACHE = 'salah-guide-v2';

// The app shell: everything needed to open the guide with no connection.
// Why the Google Fonts URL is not listed: cross-origin responses are opaque,
// and cache.addAll() rejects them, which would stop the whole install.
// The fetch handler below caches the font the first time it loads online.
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS))
  );
  // Why: activate the new worker immediately rather than waiting for every tab to close.
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  // Remove caches left behind by older versions.
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Cache-first: answer from the cache when possible, otherwise fetch and save a copy.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;

      return fetch(event.request).then((response) => {
        // Why clone: a response body can only be read once, so one copy goes to the cache
        // and the other goes to the page.
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        return response;
      });
    })
  );
});
