// V1.8.0 – mở app nhanh: trả ngay bản đã lưu trong máy (stale-while-revalidate),
// đồng thời tải bản mới từ GitHub ở nền cho lần mở sau.
// Trước đây index.html dùng network-first nên mỗi lần mở phải chờ GitHub (chậm khi mạng yếu).
const CACHE = 'an-duc-pwa-v21-v1926-face';
const ASSETS = [
  './', './index.html', './config.js', './manifest.json',
  './icon-120.png','./icon-152.png','./icon-167.png',
  './icon-180.png','./icon-192.png','./icon-512.png',
  './icon-maskable-512.png','./icon-1024.png','./logo-thon-an-duc.svg'
];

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
  // Chỉ lưu lớp vỏ tĩnh trên GitHub. KHÔNG BAO GIỜ chặn/lưu Apps Script hay dữ liệu.
  if (url.origin !== self.location.origin) return;
  const isNav = req.mode === 'navigate';
  const key = isNav ? './index.html' : req;
  const network = fetch(req, {cache: 'no-cache'}).then(resp => putIfOk(key, resp));
  event.respondWith(
    caches.match(key, {ignoreSearch: true}).then(cached => {
      if (cached) {
        event.waitUntil(network.catch(() => {}));
        return cached;
      }
      return network.catch(() => caches.match('./index.html'));
    })
  );
});
