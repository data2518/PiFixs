// PiFix service worker — caches the app's static shell (icons, manifest,
// built CSS/JS chunks) so repeat visits render instantly from disk instead
// of waiting on the network, and the shell still opens when briefly offline.
// It deliberately never touches API routes (/api/*) or the Pi SDK script:
// chat, mining, and auth data must always come from the network, never
// a stale cache.

const CACHE_NAME = "pifix-static-v2";
const PRECACHE_URLS = ["/manifest.json", "/icon.svg", "/icon-light-32x32.png", "/icon-dark-32x32.png", "/apple-icon.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Never cache API calls, the Pi SDK, or cross-origin requests — those
  // must always be fresh/live.
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) {
    return;
  }

  // Build chunks are network-first so a new build can never be paired with
  // stale cached JS/CSS (a mismatch leaves the content area blank).
  if (url.pathname.startsWith("/_next/")) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  if (PRECACHE_URLS.includes(url.pathname)) {
    event.respondWith(caches.match(request).then((cached) => cached || fetch(request)));
    return;
  }

  // Everything else (pages/navigation): network-first with a cache fallback
  // so the shell can still open when the device briefly loses connectivity.
  event.respondWith(
    fetch(request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        return response;
      })
      .catch(() => caches.match(request))
  );
});
