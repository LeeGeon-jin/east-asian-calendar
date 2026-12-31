/* East Asian Calendar — minimal offline precache for language entries. */
const CACHE_NAME = "eac-entry-v1";

const PRECACHE_URLS = [
  "/",
  "/zh/",
  "/zh-hant/",
  "/vi/",
  "/ko/",
  "/ja/",
  "/en/",
  "/manifest.webmanifest",
  "/manifest-zh.webmanifest",
  "/manifest-zh-hant.webmanifest",
  "/manifest-vi.webmanifest",
  "/manifest-ko.webmanifest",
  "/manifest-ja.webmanifest",
  "/manifest-en.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
  "/favicon.ico",
  "/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(PRECACHE_URLS).catch(() => undefined),
    ),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      ),
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then((cached) => {
      const fetched = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || fetched;
    }),
  );
});
