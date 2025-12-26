const CACHE_NAME = "presence-cache-v1";
const FILES_TO_CACHE = [
    "index.html",
    "presence.html",
    "style.css",
    "script.js",
    "assets/logo.png"
];

self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(FILES_TO_CACHE);
        })
    );
});

self.addEventListener("fetch", event => {
    event.respondWith(
        caches.match(event.request).then(response => {
            return response || fetch(event.request);
        })
    );
});
