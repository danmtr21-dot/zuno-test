/* Offline support. Pages come from the network first, hashed assets from the cache first. */
const CACHE = 'queensward-v3b';
// The first visit loads before this worker is in charge, so it fetches the page's own files itself.
self.addEventListener('install', (e) => { e.waitUntil((async () => { const c = await caches.open(CACHE); const html = await (await fetch('./', { cache: 'no-cache' })).text(); const files = [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((m) => m[1]); await c.addAll(['./', ...new Set(files)]); await self.skipWaiting(); })()); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith('queensward') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const save = (res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(r, copy)); } return res; };
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(save).catch(() => caches.match(r).then((m) => m || caches.match('./'))));
  else e.respondWith(caches.match(r).then((m) => m || fetch(r).then(save)));
});
