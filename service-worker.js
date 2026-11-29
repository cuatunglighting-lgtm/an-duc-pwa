const CACHE = 'an-duc-pwa-v15-security-perf';
const ASSETS = [
  './', './index.html', './config.js', './manifest.json',
  './icon-120.png','./icon-152.png','./icon-167.png',
  './icon-180.png','./icon-192.png','./icon-512.png',
  './icon-maskable-512.png','./icon-1024.png','./logo-thon-an-duc.svg'
];
// Tệp có thể thay đổi khi cập nhật (URL Web App, giao diện vỏ): ưu tiên mạng.
const NETWORK_FIRST = ['/', '/index.html', '/config.js', '/manifest.json'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.indexOf('an-duc-pwa-') === 0 && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

function putIfOk(req, resp) {
  // Chỉ lưu phản hồi thành công cùng origin; không lưu trang lỗi 404/500.
  if (resp && resp.ok && resp.type === 'basic') {
    const copy = resp.clone();
    caches.open(CACHE).then(c => c.put(req, copy));
  }
  return resp;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Only cache this static wrapper. Never intercept the Apps Script iframe.
  if (url.origin !== self.location.origin) return;
  const scopePath = new URL(self.registration.scope).pathname;
  const rel = '/' + url.pathname.slice(scopePath.length);
  const networkFirst = req.mode === 'navigate' || NETWORK_FIRST.indexOf(rel) !== -1;
  if (networkFirst) {
    event.respondWith(
      fetch(req).then(resp => putIfOk(req, resp))
        .catch(() => caches.match(req, {ignoreSearch: true}).then(c => c || caches.match('./index.html')))
    );
    return;
  }
  event.respondWith(caches.match(req).then(cached => cached || fetch(req).then(resp => putIfOk(req, resp))));
});
