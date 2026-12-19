/* Service worker de FinStreak. Sencillo y sin librerías.
 * - Precachea el "armazón": página offline e iconos.
 * - Navegación: red primero; sin red, caché (solo rutas públicas) y si no, /offline.html.
 * - Estáticos inmutables de Next (/_next/static) e iconos: caché primero.
 * - Nunca toca: otros orígenes (Supabase), POST, /api, peticiones con Authorization,
 *   RSC, ni guarda HTML de páginas con sesión (solo la landing y el acceso).
 * Para publicar cambios del SW basta con subir VERSION. */
const VERSION = "v2";
const CACHE_APP = `finstreak-app-${VERSION}`;
const CACHE_STATIC = "finstreak-static"; // hashes de Next: no caduca por versión
const PRECACHE = ["/offline.html", "/icons/icon-192.png", "/icons/icon-512.png", "/logo-af.svg"];
const RUTAS_PUBLICAS = ["/", "/login", "/register"];

self.addEventListener("install", (event) => {
  // Sin skipWaiting automático: la versión nueva espera hasta que la página lo pida (ver PwaRegistro).
  event.waitUntil(caches.open(CACHE_APP).then((c) => c.addAll(PRECACHE)));
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("finstreak-app-") && k !== CACHE_APP)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase y demás: directo a la red
  if (url.pathname.startsWith("/api/")) return;
  if (req.headers.has("authorization")) return;
  if (req.headers.has("rsc") || url.searchParams.has("_rsc")) return;

  // Navegación: red primero
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const publica = RUTAS_PUBLICAS.includes(url.pathname);
          if (publica && res.ok && !res.redirected && !res.headers.has("set-cookie")) {
            const copia = res.clone();
            caches.open(CACHE_APP).then((c) => c.put(req, copia));
          }
          return res;
        })
        .catch(async () => {
          const guardada = await caches.match(req, { cacheName: CACHE_APP });
          return guardada || (await caches.match("/offline.html")) || Response.error();
        })
    );
    return;
  }

  // Estáticos inmutables e iconos: caché primero
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copia = res.clone();
              const nombre = url.pathname.startsWith("/icons/") ? CACHE_APP : CACHE_STATIC;
              caches.open(nombre).then((c) => c.put(req, copia));
            }
            return res;
          })
      )
    );
  }
});

// Recordatorio de la racha (notificaciones push). El servidor manda { titulo, cuerpo, url }.
self.addEventListener("push", (event) => {
  let datos = {};
  try {
    datos = event.data ? event.data.json() : {};
  } catch {
    datos = { cuerpo: event.data ? event.data.text() : "" };
  }
  event.waitUntil(
    self.registration.showNotification(datos.titulo || "FinStreak 🔥", {
      body: datos.cuerpo || "Haz hoy tu lección para no perder la racha.",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      tag: "finstreak-racha", // un aviso nuevo sustituye al anterior: nunca se acumulan
      data: { url: datos.url || "/ruta" },
    })
  );
});

// Al tocar el aviso: si la app ya está abierta, se enfoca y va a la lección; si no, se abre.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const destino = new URL((event.notification.data && event.notification.data.url) || "/ruta", self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((ventanas) => {
      for (const v of ventanas) {
        if (new URL(v.url).origin === self.location.origin && "focus" in v) {
          return v.focus().then((f) => (f && "navigate" in f ? f.navigate(destino) : f));
        }
      }
      return self.clients.openWindow(destino);
    })
  );
});
