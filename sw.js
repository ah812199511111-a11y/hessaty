/* ===== Service Worker — أوفلاين كامل ===== */
const CACHE = 'hessaty-1797124174';
const ASSETS = [
  './',
  'index.html',
  'styles.css?v=1797124174',
  'manifest.webmanifest',
  'js/config.js?v=1797124174',
  'js/store.js?v=1797124174',
  'js/calc.js?v=1797124174',
  'js/ui.js?v=1797124174',
  'js/runtime.js?v=1797124174',
  'js/home.js?v=1797124174',
  'js/students.js?v=1797124174',
  'js/attendance.js?v=1797124174',
  'js/groups.js?v=1797124174',
  'js/fees.js?v=1797124174',
  'js/report.js?v=1797124174',
  'js/calendar.js?v=1797124174',
  'js/onboard.js?v=1797124174',
  'js/more.js?v=1797124174',
  'js/app.js?v=1797124174',
  'fonts/cairo-arabic.woff2',
  'fonts/cairo-latin.woff2',
  'fonts/cairo-latin-ext.woff2',
  'fonts/kufi-arabic.woff2',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(ASSETS).catch(err => console.warn('precache partial', err)))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if(req.method !== 'GET') return;
  const url = new URL(req.url);
  if(url.origin !== location.origin) return;

  if(req.mode === 'navigate'){
    event.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
        return res;
      }).catch(() => caches.match('index.html').then(hit => hit || caches.match('./')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(hit => {
      if(hit) return hit;
      return fetch(req).then(res => {
        if(res && res.ok){
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      });
    })
  );
});
