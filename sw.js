const CACHE = 'stack-v1.1.2';
const ASSETS = [
  './', './index.html', './play.html', './manifest.webmanifest?v=1.1.2', './src/app.js?v=1.1.2', './src/game.js?v=1.1.2',
  './src/palettes.js?v=1.1.2', './src/storage.js?v=1.1.2', './src/audio.js?v=1.1.2', './src/styles.css?v=1.1.2',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png',
  './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (event) => event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(fetch(event.request).then((response) => {
    const copy = response.clone();
    caches.open(CACHE).then((cache) => cache.put(event.request, copy));
    return response;
  }).catch(async () => {
    const cached = await caches.match(event.request);
    return cached || caches.match('./index.html');
  }));
});
