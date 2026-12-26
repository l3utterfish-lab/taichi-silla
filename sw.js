// Guarda la app en el móvil para que funcione sin internet. Con internet, usa siempre la versión más nueva.
const CAJA = "taichi-suave-1";
const TODO = ["./", "index.html", "dedicatoria.js", "rutina.js", "figura.js", "musica.js", "app.js", "manifest.webmanifest", "icono-180.png", "icono-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CAJA).then(c => c.addAll(TODO)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("taichi-suave-") && k !== CAJA).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CAJA).then(c => c.put(e.request, copia))); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
