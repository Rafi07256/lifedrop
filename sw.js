const CACHE_NAME = "lifedrop-v1";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  // Firebase ও বাইরের API রিকোয়েস্ট সরাসরি নেটওয়ার্ক থেকে চলবে
  if (
    event.request.method !== "GET" ||
    event.request.url.includes("firebase") ||
    event.request.url.includes("googleapis")
  ) {
    return;
  }

  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request))
  );
});