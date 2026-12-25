const CACHE = "docreader-v-9a4017bc4e75";
const PRECACHE = ["./", "./index.html", "./styles.css", "./app.js", "./doccore.js", "./doccore_bg.wasm", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./favicon.ico", "./logo-symbol.png", "./apple-touch-icon.png", "./vendor/pdfjs/pdf.mjs", "./vendor/pdfjs/pdf.worker.mjs", "./samples/sample-math.docx", "./samples/sample.csv", "./samples/sample.docx", "./samples/sample.epub", "./samples/sample.md", "./samples/sample.odt", "./samples/sample.pdf", "./samples/sample.pptx", "./samples/sample.rtf", "./samples/sample.txt", "./samples/sample.xlsx"];
self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => Promise.all(PRECACHE.map((url) =>
      fetch(url, { cache: "no-store" }).then((r) => { if (r.ok) return c.put(url, r); })
    ))).then(() => self.skipWaiting())
  );
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req, { cache: "no-store" }).then((resp) => {
        const copy = resp.clone();
        caches.open(CACHE).then((c) => c.put("./index.html", copy));
        return resp;
      }).catch(() => caches.match("./index.html"))
    );
    return;
  }
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      const network = fetch(req, { cache: "no-store" }).then((resp) => {
        if (resp.ok && new URL(req.url).origin === self.location.origin) {
          const copy = resp.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return resp;
      }).catch(() => hit);
      if (hit) {
        // stale-while-revalidate: serve cache now, refresh for next load
        e.waitUntil(network);
        return hit;
      }
      return network;
    })
  );
});
