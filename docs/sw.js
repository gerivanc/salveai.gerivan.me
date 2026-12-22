'use strict';

const CACHE_VERSION = 'salveai-v1.0.3';
const CACHE_PREFIX = 'salveai-';

const REQUIRED_ASSETS = [
    './',
    './index.html',
    './site.webmanifest',
    './style.css',
    './secoes.css',
    './theme.js',
    './config.js',
    './core.js',
    './app.js',
    './ui.js'
];

const OPTIONAL_ASSETS = [
    './404.html',
    './fonts/big-shoulders-display-latin-700-normal.woff2',
    './fonts/big-shoulders-display-latin-900-normal.woff2',
    './fonts/atkinson-hyperlegible-latin-400-normal.woff2',
    './fonts/atkinson-hyperlegible-latin-700-normal.woff2',
    './favicon.svg',
    './favicon.ico',
    './favicon-96x96.png',
    './apple-touch-icon.png',
    './web-app-manifest-192x192.png',
    './web-app-manifest-512x512.png'
];

const SHELL_PATHS = new Set(['/', '/index.html']);

// Instalação: cacheia REQUIRED com fallback individual, OPTIONAL com log
self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_VERSION);
        
        // Cacheia REQUIRED individualmente para evitar falha atômica
        await Promise.all(
            REQUIRED_ASSETS.map(async (url) => {
                try {
                    await cache.add(new Request(url, { cache: 'reload' }));
                } catch (err) {
                    console.error(`[SW] Falha ao cachear REQUIRED: ${url}`, err);
                    throw err; // Falha crítica: aborta instalação
                }
            })
        );
        
        // Cacheia OPTIONAL com log de falhas não-críticas
        await Promise.all(
            OPTIONAL_ASSETS.map(async (url) => {
                try {
                    await cache.add(new Request(url, { cache: 'reload' }));
                } catch (err) {
                    console.warn(`[SW] Asset opcional não cacheado: ${url}`);
                }
            })
        );
        
        await self.skipWaiting();
    })());
});

// Ativação: limpa caches antigos e assume controle
self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(
            keys
                .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_VERSION)
                .map((key) => {
                    console.log(`[SW] Removendo cache antigo: ${key}`);
                    return caches.delete(key);
                })
        );
        await self.clients.claim();
    })());
});

// Interceptação de requests
self.addEventListener('fetch', (event) => {
    const request = event.request;

    if (request.method !== 'GET') return;

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    if (request.mode === 'navigate') {
        event.respondWith(networkFirst(request, url));
        return;
    }

    // CSS e JS pela rede primeiro: página nova nunca roda com estilo ou script antigo.
    if (/\.(css|js)$/.test(url.pathname)) {
        event.respondWith(assetNetworkFirst(request));
        return;
    }

    event.respondWith(staleWhileRevalidate(request, event));
});

// Estratégia Network-First para navegações
async function networkFirst(request, url) {
    const cache = await caches.open(CACHE_VERSION);
    try {
        const response = await fetch(request);
        if (response && response.ok && response.type === 'basic') {
            if (SHELL_PATHS.has(url.pathname)) {
                cache.put('./', response.clone());
            } else if (!url.search) {
                cache.put(request, response.clone());
            }
        }
        return response;
    } catch (error) {
        const own = SHELL_PATHS.has(url.pathname)
            ? null
            : await cache.match(request, { ignoreSearch: true });
        const cached = own || (await cache.match('./')) || (await cache.match('./index.html'));
        if (cached) return cached;
        throw error;
    }
}

// Estratégia Network-First para CSS e JS
async function assetNetworkFirst(request) {
    const cache = await caches.open(CACHE_VERSION);
    try {
        const response = await fetch(request, { cache: 'no-cache' });
        if (response.ok && response.type === 'basic' && !new URL(request.url).search) {
            cache.put(request, response.clone());
        }
        return response;
    } catch (error) {
        return (await cache.match(request, { ignoreSearch: true })) || Response.error();
    }
}

// Estratégia Stale-While-Revalidate para assets
async function staleWhileRevalidate(request, event) {
    const cache = await caches.open(CACHE_VERSION);
    const cached = await cache.match(request, { ignoreSearch: true });

    const networkUpdate = fetch(request)
        .then((response) => {
            if (response && response.ok && response.type === 'basic' && !new URL(request.url).search) {
                cache.put(request, response.clone());
            }
            return response;
        })
        .catch(() => undefined);

    if (cached) {
        event.waitUntil(networkUpdate);
        return cached;
    }

    const response = await networkUpdate;
    return response || Response.error();
}

// Handler para comunicação com a página principal
self.addEventListener('message', (event) => {
    if (event.data === 'SKIP_WAITING') {
        self.skipWaiting();
    } else if (event.data === 'CLEAR_CACHE') {
        event.waitUntil(
            caches.keys().then((keys) => Promise.all(
                keys
                    .filter((key) => key.startsWith(CACHE_PREFIX))
                    .map((key) => caches.delete(key))
            ))
        );
    }
});
