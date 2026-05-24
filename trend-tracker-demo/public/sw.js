// Minimal service worker for PWA installability. Network-first passthrough — no
// aggressive caching (the app is server-rendered and data is always fresh).
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  // Pass through to the network; fall back to cache if offline.
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request)),
  );
});
