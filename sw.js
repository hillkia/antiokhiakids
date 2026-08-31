// AntiokhiaKids — service worker sederhana supaya bisa dibuka walau internet lambat.
const CACHE = 'antiokhiakids-v36';
const ASSETS = ['./', 'index.html', 'app.css', 'app.js', 'data.js', 'qr.js', 'icon.svg', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// NETWORK-FIRST: selalu ambil versi terbaru saat online; cache hanya untuk cadangan offline.
// (Sebelumnya cache-first bikin perbaikan tak muncul sampai reload berkali-kali.)
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.pathname.startsWith('/api/')) return;        // API selalu langsung ke server
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok && url.origin === location.origin) {
        const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request).then(hit => hit || caches.match('index.html')))
  );
});
