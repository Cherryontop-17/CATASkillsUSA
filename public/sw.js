/*
 * CATA SkillsUSA service worker: lets the installed app open fast and work offline.
 * - Pages: network first, so members always get the latest site; the last copy is used offline.
 * - Built files (/_expo/static, /assets): cache first. Their names change on every build, so they never go stale.
 * A new VERSION (set per build) drops every old cache.
 */
// Both lines are filled in at build time by scripts/sw-precache.mjs (every new build gets a new version).
const VERSION = 'dev';
const PRECACHE = [];
const PAGES = `pages-${VERSION}`;
const STATIC = `static-${VERSION}`;

self.addEventListener('install', (event) => {
  // Save the page and every code bundle up front, so screens open offline even if they were never visited.
  event.waitUntil(Promise.all([caches.open(PAGES).then((c) => c.add('/')), caches.open(STATIC).then((c) => c.addAll(PRECACHE))]));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== PAGES && k !== STATIC).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    // Single-page app: every route is the same index.html, cached under '/'.
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(PAGES).then((c) => c.put('/', copy));
          }
          return res;
        })
        .catch(() => caches.match('/')),
    );
    return;
  }

  if (url.pathname.startsWith('/_expo/static/') || url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(STATIC).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
  }
});
