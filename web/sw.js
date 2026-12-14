/* Friv Classic Reborn — service worker */
const SHELL = 'fcr-shell-v1';
const THUMBS = 'fcr-thumbs-v1';
const SHELL_FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './js/app.js',
  './data/games.js',
  './vendor/ruffle/ruffle.js',
  './assets/fonts/frivFont.woff',
  './assets/ruffle/friv-logo-classic-loader.svg',
  './assets/img/icon-192.png',
  './assets/img/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL).then(c => c.addAll(SHELL_FILES)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== SHELL && k !== THUMBS).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Jogos e wasm nunca entram no cache: são grandes e já vivem no disco.
  if (url.pathname.includes('/games/') || url.pathname.endsWith('.wasm')) return;

  if (url.pathname.includes('/thumbs/')) {
    event.respondWith(
      caches.open(THUMBS).then(async cache => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const net = await fetch(req);
        if (net.ok) cache.put(req, net.clone());
        return net;
      }).catch(() => fetch(req))
    );
    return;
  }

  if (req.mode === 'navigate' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(req).then(net => {
        const copy = net.clone();
        caches.open(SHELL).then(c => c.put('./index.html', copy)).catch(() => {});
        return net;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(net => {
      if (net.ok) caches.open(SHELL).then(c => c.put(req, net.clone())).catch(() => {});
      return net;
    }))
  );
});
