/*
 * Salve aí na sua Agenda (salveai.gerivan.me) - Service Worker (PWA)
 * Copyright © 2026 Gerivan Costa dos Santos
 * GitHub: https://github.com/gerivanc/salveai.gerivan.me
 * MIT License: https://github.com/gerivanc/salveai.gerivan.me/blob/main/LICENSE
 * Version: 1.0.0
 *
 * Purpose:
 *   - Makes the app installable as a Progressive Web App (browsers
 *     require a registered service worker with a fetch handler).
 *   - Lets the whole app (page, scripts, styles, fonts, icons) open even
 *     without a connection, so the installed app always launches and the
 *     calendar sheet, live clock and form keep working offline.
 *
 * Security / data-freshness notes:
 *   - Only same-origin GET requests are handled. Everything that talks to
 *     Google (Calendar API on www.googleapis.com, Google sign-in on
 *     accounts.google.com, the calendar.google.com link) is cross-origin and
 *     is left to the browser untouched: tokens and API responses are NEVER
 *     cached.
 *   - Navigations are stored once, under the clean shell URL ('./'), and only
 *     for the app page itself: prefill links (?titulo=..., ?hora=...,
 *     ?duracao=...) do not create extra cache entries, and the 404 page can
 *     never replace the app shell.
 *   - Requests carrying a query string are not stored, so the cache cannot
 *     grow without bound.
 *
 * Releases:
 *   - Bump CACHE_VERSION on every release so old caches are discarded.
 *     Static assets are stale-while-revalidate: without a bump, a change
 *     (including config.js) only shows up on the second visit.
 */

'use strict';

const CACHE_VERSION = 'salveai-v1.0.0';
const CACHE_PREFIX = 'salveai-';

const REQUIRED_ASSETS = [
    './',
    './index.html',
    './site.webmanifest',
    './style.css',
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

self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_VERSION);
        await cache.addAll(REQUIRED_ASSETS);
        await Promise.all(
            OPTIONAL_ASSETS.map((url) => cache.add(url).catch(() => undefined))
        );
        await self.skipWaiting();
    })());
});

self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        const keys = await caches.keys();
        await Promise.all(
            keys
                .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_VERSION)
                .map((key) => caches.delete(key))
        );
        await self.clients.claim();
    })());
});

self.addEventListener('fetch', (event) => {
    const request = event.request;

    if (request.method !== 'GET') return;

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    if (request.mode === 'navigate') {
        event.respondWith(networkFirst(request, url));
        return;
    }

    event.respondWith(staleWhileRevalidate(request, event));
});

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
