const CACHE_NAME = 'travel-prescription-cache-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/index.css',
  '/index.js',
  '/form.html',
  '/form.css',
  '/form.js',
  '/result.html',
  '/result.css',
  '/js/main.js',
  '/js/planRenderer.js',
  '/js/scoreUtils.js',
  '/js/optimizer.js',
  '/js/durationUtils.js',
  '/manifest.json',
  '/icons/icon-512.png'
];

// インストール：キャッシュする
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(urlsToCache);
    })
  );
});

// フェッチ：キャッシュから応答
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      return response || fetch(event.request);
    })
  );
});