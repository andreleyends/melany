// ==========================================================
// Service worker: hace que la página se pueda instalar como app.
//
// Estrategia "primero internet": cada vez que se abre, busca la
// versión más nueva en GitHub. Solo si no hay señal muestra la
// última versión guardada. Así las fotos y cambios nuevos que
// subas aparecen solos, sin reinstalar nada.
// ==========================================================
const CACHE = "album-v1";

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Solo archivos de esta página; la música se deja pasar (se pide por partes)
  if (request.method !== "GET" || url.origin !== location.origin) return;
  if (request.headers.has("range") || url.pathname.endsWith(".mp3")) return;

  event.respondWith((async () => {
    try {
      const fresh = await fetch(request, { cache: "no-cache" });
      if (fresh.ok) {
        const copy = fresh.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy));
      }
      return fresh;
    } catch {
      const saved = await caches.match(request, { ignoreSearch: true });
      return saved || caches.match("./");
    }
  })());
});
