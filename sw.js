/* Cache the application shell only. Market data always comes from the network. */
const CACHE = 'simple-chart-shell-v1';
const BASE = new URL('./', self.location.href);
const SHELL = [BASE.href, new URL('manifest.webmanifest', BASE).href, new URL('icon-192.png', BASE).href, new URL('icon-512.png', BASE).href];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL))));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('simple-chart-shell-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== BASE.origin) return;
  if (event.request.mode === 'navigate' && (url.pathname === BASE.pathname || url.pathname === BASE.pathname + 'index.html')) {
    event.respondWith(fetch(event.request).then(response => { if (response.ok) { const copy = response.clone(); caches.open(CACHE).then(c => c.put(BASE.href, copy)); } return response; }).catch(() => caches.match(BASE.href)));
  } else if (SHELL.includes(url.href)) {
    event.respondWith(caches.match(event.request).then(response => response || fetch(event.request)));
  }
});
