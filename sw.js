// Garde l'application dans le téléphone. Avec internet : la dernière version. Sans internet ou réseau trop lent : la copie gardée.
const CACHE = 'alerte-cholera';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const page = e.request.mode === 'navigate';
  e.respondWith(caches.open(CACHE).then(async c => {
    const key = page ? './index.html' : e.request;
    const old = await c.match(key, { ignoreSearch: true });
    const net = fetch(page ? e.request.url : e.request, { cache: 'no-cache' }).then(async r => { if (r.ok) await c.put(key, r.clone()); return r; });
    if (!old) return net;
    e.waitUntil(net.catch(() => {}));
    if (!page) return old;
    const wait = new Promise(r => setTimeout(() => r(old), 5000));
    return Promise.race([net.then(r => r.ok ? r : old).catch(() => old), wait]);
  }));
});
