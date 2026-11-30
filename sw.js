const CACHE_NAME = "roktonir-v2";
const APP_SHELL = [
  "./",
  "./index.html",
  "./dashboard.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      Promise.allSettled(APP_SHELL.map((url) => cache.add(url).catch(() => {})))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = req.url;

  // লাইভ Firebase ডাটাবেস ও Auth কখনো ক্যাশ করবে না
  if (
    req.method !== "GET" ||
    url.includes("firebaseio.com") ||
    url.includes("identitytoolkit") ||
    url.includes("securetoken") ||
    url.includes("firebaseinstallations")
  ) {
    return;
  }

  // ক্যাশ থেকে সাথে সাথে ওপেন হবে, আর ব্যাকগ্রাউন্ডে নতুন ভার্সন আপডেট হবে
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(req).then((cached) => {
        const networkFetch = fetch(req)
          .then((res) => {
            if (res && res.status === 200) {
              cache.put(req, res.clone());
            }
            return res;
          })
          .catch(() => cached);

        return cached || networkFetch;
      })
    )
  );
});
