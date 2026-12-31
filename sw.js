// Macht die App installierbar und ohne Internet startbar. VERSION erhöht bauen.py von selbst.
const VERSION = 4, CACHE = 'filme-v' + VERSION;
const FILES = ['./index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const all = await Promise.all(FILES.map(async f => { const r = await fetch(f + '?v=' + VERSION, { cache: 'reload' }); if (!r.ok || r.redirected) throw new Error(f); return [f, new Response(await r.blob(), { headers: r.headers })]; }));
  if (!(await all[0][1].clone().text()).includes('APP_VER=' + VERSION + ',')) throw new Error('Fassung noch nicht vollständig online');
  const c = await caches.open(CACHE); await Promise.all(all.map(([f, r]) => c.put(f, r))); await self.skipWaiting();
})()));
// Nur eigene alte Speicher löschen: unter derselben Adresse laufen auch die anderen Apps
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('filme-v') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), base = new URL('./', self.location).href;
  if (e.request.method !== 'GET' || !(url.origin + url.pathname).startsWith(base)) return;
  const name = e.request.mode === 'navigate' ? './index.html' : './' + (url.origin + url.pathname).slice(base.length);
  e.respondWith(caches.open(CACHE).then(c => c.match(name)).then(r => r || fetch(e.request)));
});
