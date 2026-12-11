/**
 * House of Nihira — service worker.
 * Network-first for navigations (always fresh when online), cache fallback
 * when offline. Static assets are cached stale-while-revalidate.
 */
// Bump the version whenever OFFLINE_URLS or caching rules change, so old
// caches (e.g. the redirecting /shop page) are dropped on activate.
const CACHE = "nihira-v2";
const OFFLINE_URLS = ["/", "/collection", "/manifest.webmanifest", "/icon.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(OFFLINE_URLS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Never cache server functions / API
  if (url.pathname.startsWith("/_serverFn") || url.pathname.includes("/api/")) return;

  // Navigations: network-first, fall back to cache, then offline shell
  if (request.mode === "navigate") {
    e.respondWith(
      fetch(request)
        .then((res) => {
          // Only keep real pages: a cached redirect can't be served back for a
          // navigation, and error pages shouldn't become the offline copy.
          if (res.ok && !res.redirected) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(() => caches.match(request).then((r) => r || caches.match("/"))),
    );
    return;
  }

  // Static assets: stale-while-revalidate
  e.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((res) => {
          if (res.ok) caches.open(CACHE).then((c) => c.put(request, res.clone()));
          return res;
        })
        .catch(() => cached);
      return cached || network;
    }),
  );
});
