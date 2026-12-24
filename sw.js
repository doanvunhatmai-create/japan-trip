// Lưu giao diện app trên máy để mở được khi không có mạng.
// Dữ liệu chuyến đi nằm trong localStorage, không qua đây.
const CACHE = 'japan-trip-v3';
const SHELL = ['./', 'index.html', 'manifest.webmanifest'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== 'jt-files').map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // Mạng trước (để nhận bản app mới), không có mạng thì dùng bản đã lưu.
  e.respondWith(
    (req.mode === 'navigate' ? fetch(req.url, { cache: 'no-store' }) : fetch(req)).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
