// scripts/prepare-site.mjs replaces the development version and precache list
// with a content hash and the complete set of files in the production build.
const CACHE_VERSION = 'development';
const urlsToCache = [
  './',
  './index.html',
  './make10.html',
  './sudoku.html',
  './balls.html',
  './tetris.html',
  './manifest.json',
  './icons/192.png',
  './icons/512.png'
];

// Keep this app's caches separate from other GitHub Pages projects on the origin.
const CACHE_PREFIX = `webgames:${self.registration.scope}:`;
const CACHE_NAME = `${CACHE_PREFIX}${CACHE_VERSION}`;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    if (CACHE_VERSION !== 'development') {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(urlsToCache);
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    if (CACHE_VERSION !== 'development') {
      const keys = await caches.keys();
      await Promise.all(keys
        .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
        .map(key => caches.delete(key)));
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (CACHE_VERSION === 'development' || request.method !== 'GET' ||
      !request.url.startsWith(self.registration.scope)) return;

  // Prefer fresh pages when online; use the precached page when offline.
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        return await fetch(request);
      } catch {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match(request, { ignoreSearch: true })) || Response.error();
      }
    })());
    return;
  }

  // Cache-first for versioned assets. Never return HTML to a JS/CSS request.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    return (await cache.match(request)) || fetch(request);
  })());
});
