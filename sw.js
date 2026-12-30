// يحفظ الصفحة والخطوط لتفتح دون إنترنت. الفيديو لا يُحفظ.
const C = 'darb-1';
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'manifest.webmanifest', 'icon-192.png'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('darb-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (e.request.mode === 'navigate' && u.origin === location.origin) {
    const net = fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put('./', k))); } return r; });
    const old = () => caches.match('./');
    e.respondWith(Promise.race([net, new Promise((_, no) => setTimeout(no, 5000))]).catch(() => old().then(r => r || net)));
  } else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname) || u.origin === location.origin) {
    e.respondWith(caches.match(e.request).then(r => {
      const net = fetch(e.request).then(n => { if (n.ok || n.type === 'opaque') { const k = n.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return n; });
      if (r) { net.catch(() => {}); return r; }
      return net;
    }));
  }
});
