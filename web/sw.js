/* Friv Classic Reborn — service worker */
const SHELL = 'fcr-shell-v2';
const THUMBS = 'fcr-thumbs-v2';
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
    caches.open(SHELL)
      .then(c => Promise.all(SHELL_FILES.map(f => c.add(f).catch(() => {}))))
      .then(() => self.skipWaiting())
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

  // Código e dados: rede primeiro, cache só como reserva offline. Assim uma
  // correção publicada nunca fica presa atrás de um cache antigo.
  const revalidate = req.mode === 'navigate'
    || /\.(html|js|mjs|json|webmanifest|css)$/i.test(url.pathname);
  if (revalidate) {
    event.respondWith(
      fetch(req).then(net => {
        if (net && net.ok) {
          const copy = net.clone();
          caches.open(SHELL).then(c => c.put(req, copy)).catch(() => {});
        }
        return net;
      }).catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(net => {
      if (net.ok) {
        const bucket = url.pathname.includes('/thumbs/') ? THUMBS : SHELL;
        const copy = net.clone();
        caches.open(bucket).then(c => c.put(req, copy)).catch(() => {});
      }
      return net;
    }))
  );
});
