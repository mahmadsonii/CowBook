const CACHE_NAME = 'cowbook-cache-v1';
const urlsToCache = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './logo.png' // Агар сурат дошта бошӣ, номашро инҷо навис
];

// Сабти файлҳо дар хотираи телефон
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(urlsToCache);
    })
  );
});

// Хондан аз кэш вақте интернет нест
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request);
    })
  );
});
