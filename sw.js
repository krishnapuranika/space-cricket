// Network first, so updates arrive when online; saved copy when offline.
const C = 'space-cricket-tables';
const FONT = 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&display=swap';
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(C);
  await c.addAll(['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']);
  try {
    const r = await fetch(FONT), css = await r.clone().text();
    await c.put(FONT, r);
    await c.addAll([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]));
  } catch {}
  self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    try {
      const r = await fetch(e.request);
      if (r.ok) c.put(e.request, r.clone());
      return r;
    } catch {
      return (await c.match(e.request, {ignoreSearch: e.request.mode === 'navigate', ignoreVary: true})) || Response.error();
    }
  })());
});
