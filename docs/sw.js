/* Salve aí · service worker: deixa o app instalável e funcionando offline.
   Ao alterar QUALQUER arquivo publicado, aumente a versão de CACHE. */
const CACHE = 'salveai-v3';
const ASSETS = [
  './', './index.html', './404.html', './style.css', './theme.js', './config.js', './core.js', './app.js', './ui.js',
  './site.webmanifest', './favicon.svg', './favicon.ico', './favicon-96x96.png', './apple-touch-icon.png',
  './web-app-manifest-192x192.png', './web-app-manifest-512x512.png',
  './fonts/big-shoulders-display-latin-700-normal.woff2',
  './fonts/big-shoulders-display-latin-900-normal.woff2',
  './fonts/atkinson-hyperlegible-latin-400-normal.woff2',
  './fonts/atkinson-hyperlegible-latin-700-normal.woff2'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // Se algum arquivo faltar, não instala (evita um SW "meio instalado").
      await cache.addAll(ASSETS);
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Rede primeiro (pega atualizações), cache como reserva offline. Só mesma origem.
// Fallback para index.html SOMENTE em navegação (nunca serve HTML no lugar de JS/CSS).
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req, { ignoreSearch: true });
        if (cached) return cached;
        if (req.mode === 'navigate') {
          const shell = await caches.match('./index.html');
          if (shell) return shell;
        }
        return Response.error();
      })
  );
});
