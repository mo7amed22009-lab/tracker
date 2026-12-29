importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");

// Offline support: network first, saved copy when there is no connection
const CACHE = 'tracker-offline-v1';
const FILES = ['./', 'index.html', 'native.js', 'mod.js', 'account.js', 'extras.js', 'cities.json', 'manifest.json'];
const HOSTS = ['api.alquran.cloud', 'api.aladhan.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || (u.origin !== location.origin && !HOSTS.includes(u.hostname))) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(async () => (await caches.match(e.request, { ignoreSearch: e.request.mode === 'navigate' })) || Response.error()));
});
