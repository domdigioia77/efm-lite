/* EFM Lite: l'app si apre anche senza linea (per riprendere una partita al campo).
   Prima si prova la rete (così gli aggiornamenti arrivano subito); se non risponde in pochi secondi,
   si usa la copia salvata. Solo i file dell'app: i dati (Google Drive) non passano mai di qui. */
const CACHE = "efm-lite-app-v2";
const FILE = ["./", "index.html", "app.js", "stile.css", "manifest.webmanifest", "lib/libsodium-sumo.js", "lib/libsodium-wrappers.js", "lib/qrcode.js",
  "icone/icona-192.png", "icone/icona-512.png", "icone/icona-maskable-512.png",
  "fonts/barlow-condensed-latin-600-normal.woff2", "fonts/barlow-condensed-latin-700-normal.woff2", "fonts/barlow-latin-400-normal.woff2",
  "fonts/barlow-latin-500-italic.woff2", "fonts/barlow-latin-500-normal.woff2", "fonts/barlow-latin-600-normal.woff2", "fonts/barlow-latin-700-normal.woff2"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILE.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;   // Google, Drive: sempre e solo dalla rete
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const rete = await Promise.race([fetch(r.mode === "navigate" ? r.url : r, { cache: "no-cache" }), new Promise((_, ko) => setTimeout(() => ko(new Error("lenta")), 4000))]);
      if (rete.ok) c.put(r.mode === "navigate" ? "index.html" : r, rete.clone());
      return rete;
    } catch (err) {
      return (await c.match(r.mode === "navigate" ? "index.html" : r, { ignoreSearch: true })) || (await c.match("index.html")) || Response.error();
    }
  })());
});
