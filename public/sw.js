/* SkyDesk service worker: offline shell + fast repeat visits. Never caches API calls (Supabase is cross-origin). */
const VERSION = 'v1';
const SHELL = `skydesk-shell-${VERSION}`;
const RUNTIME = `skydesk-runtime-${VERSION}`;
const PRECACHE = ['/', '/offline.html', '/manifest.webmanifest', '/favicon.svg', '/icon-192.png', '/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(PRECACHE)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== SHELL && k !== RUNTIME).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'CACHE_URLS' && Array.isArray(e.data.urls)) {
    e.waitUntil(caches.open(RUNTIME).then((c) => Promise.all(e.data.urls.map((u) => c.add(u).catch(() => {})))));
  }
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;            // Supabase, fonts, etc. go straight to the network
  if (req.mode === 'navigate') return e.respondWith(navigate(req));
  if (url.pathname.startsWith('/assets/')) return e.respondWith(cacheFirst(req));   // hashed build files never change
  e.respondWith(staleWhileRevalidate(req));
});

async function navigate(req) {
  const cached = await caches.match('/');
  const net = fetch(req).then(async (res) => { if (res.ok) (await caches.open(SHELL)).put('/', res.clone()); return res; });
  net.catch(() => {});
  if (!cached) return net.catch(async () => (await caches.match('/offline.html')) || Response.error());
  // network first (fresh deploys), but fall back to the saved app shell when offline or slow
  return Promise.race([net.catch(() => cached), new Promise((r) => setTimeout(() => r(cached), 3500))]);
}

async function cacheFirst(req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) (await caches.open(RUNTIME)).put(req, res.clone());
  return res;
}

async function staleWhileRevalidate(req) {
  const hit = await caches.match(req);
  const net = fetch(req).then(async (res) => { if (res.ok) (await caches.open(RUNTIME)).put(req, res.clone()); return res; }).catch(() => hit);
  return hit || net;
}
