// Service worker for the ACNH Pocket Guide web app.
// - The page itself: network first, so updates arrive as soon as there is a connection;
//   falls back to the cached copy offline.
// - Everything else from this site (the ~40 MB app bundle, fonts, icons): cache first.
//   The bundle's file name changes with every build, so a new deploy is a new cache entry,
//   and bundles no longer referenced by the page are deleted.
// - Item pictures from other sites are left to the browser's normal HTTP cache.

const CACHE = 'acnh-pocket-guide-v1';

// Save the page and its app bundle right away, so the app works offline after a single visit.
// (On Vercel the bundle comes from the browser's HTTP cache here, so it is not downloaded twice.)
async function precache() {
  const cache = await caches.open(CACHE);
  const response = await fetch('/', { cache: 'no-cache' });
  if (!response.ok) return;
  await cache.put('/', response.clone());
  const html = await response.text();
  const bundles = html.match(/\/bundles\/[^"']+\.js/g) || [];
  await cache.addAll(bundles.concat(['/manifest.json', '/icons/icon-512.png']));
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

async function pruneOldBundles(html) {
  const current = new Set(html.match(/\/bundles\/[^"']+\.js/g) || []);
  if (current.size === 0) return;
  const cache = await caches.open(CACHE);
  for (const request of await cache.keys()) {
    const path = new URL(request.url).pathname;
    if (path.startsWith('/bundles/') && !current.has(path)) await cache.delete(request);
  }
}

async function handleNavigation(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) {
      await cache.put('/', response.clone());
      response.clone().text().then(pruneOldBundles).catch(() => {});
    }
    return response;
  } catch (e) {
    const cached = await cache.match('/');
    if (cached) return cached;
    throw e;
  }
}

async function handleAsset(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

// The page's update check fetches '/' directly: always ask the network, and don't store the answer,
// so the cached page keeps pointing at a bundle that is actually cached until the app reloads.
async function handlePageCheck(request) {
  try {
    return await fetch(request);
  } catch (e) {
    const cached = await caches.match('/');
    if (cached) return cached;
    throw e;
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/sw.js') return;
  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request));
  } else if (url.pathname === '/' || url.pathname === '/index.html') {
    event.respondWith(handlePageCheck(request));
  } else {
    event.respondWith(handleAsset(request));
  }
});
