// Service worker do simulador: cache da casca para abrir offline na
// borda de mata, sem rede. So arquivos do proprio site, mesma origem.
const CACHE = "fumaca-antes-do-fogo-v1";
const CASCA = [
  "./",
  "./index.html",
  "./styles.css",
  "./frame-buster.js",
  "./observabilidade-ui.js",
  "./icon.svg",
  "./manifest.webmanifest",
  "./src/app.js",
  "./src/core.js",
  "./src/dados.js",
];

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(CASCA)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys()
      .then((chaves) => Promise.all(chaves.filter((c) => c !== CACHE).map((c) => caches.delete(c))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (evento) => {
  const url = new URL(evento.request.url);
  if (evento.request.method !== "GET" || url.origin !== self.location.origin) return;
  evento.respondWith(
    caches.match(evento.request).then((guardado) => guardado || fetch(evento.request)),
  );
});
