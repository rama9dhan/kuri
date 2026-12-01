// Kuri service worker: app kebuka offline. CACHE & ASSETS ditulis ulang oleh tools/build-sw.mjs tiap rilis.
const CACHE = 'kuri-0.1.0';
const ASSETS = ['./',
  './index.html', './styles.css', './lms.css', './manifest.webmanifest', './js/app.js', './js/aura-comp.js', './js/core.js', './js/design/character.js', './js/design.js', './js/i18n.js', './js/lms/admin.js', './js/lms/api.js', './js/lms/chat.js', './js/lms/config.js', './js/lms/demo.js', './js/lms/gate.js', './js/lms/home.js', './js/lms/i18n-lms.js', './js/lms/karya.js', './js/lms/kelas.js', './js/lms/kura-base.js', './js/lms/lab.js', './js/lms/profil.js', './js/lms/pustaka.js', './js/lms/store.js', './js/sakuga-extra.js', './js/sakuga-kit.js', './js/search.js', './js/vendor/aura-fx.js', './js/vendor/sakuga/button.js', './js/vendor/sakuga/checkbox.js', './js/vendor/sakuga/input.js', './js/vendor/sakuga/progress.js', './js/vendor/sakuga/radio.js', './js/vendor/sakuga/rating.js', './js/vendor/sakuga/slider.js', './js/vendor/sakuga/tabs.js', './js/vendor/sakuga/toast.js', './js/vendor/sakuga/toggle-frames.webp', './js/vendor/sakuga/toggle.js', './js/vendor/sakuga/tooltip.js', './js/vendor/sakuga.bundle.js', './fonts/bangers-latin-400-normal.woff2', './fonts/press-start-2p-latin-400-normal.woff2', './fonts/zen-maru-gothic-latin-500-normal.woff2', './fonts/zen-maru-gothic-latin-700-normal.woff2', './fonts/zen-maru-gothic-latin-900-normal.woff2', './icons/apple-touch-icon-dark.png', './icons/apple-touch-icon.png', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-dark-192.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // API selalu ke jaringan (konten, chat, login).
  if (new URL(req.url).pathname.startsWith('/api/')) return;
  if (req.mode === 'navigate') { e.respondWith(caches.match('./index.html').then((r) => r || fetch(req))); return; }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((r) => r || fetch(req).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  })));
});
