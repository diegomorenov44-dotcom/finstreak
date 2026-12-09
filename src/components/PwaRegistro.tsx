"use client";

import { useEffect } from "react";

/** Registra el service worker solo en producción. La versión nueva se activa sola
 *  en segundo plano (sin recargar la página) y controla la app en la siguiente carga. */
export default function PwaRegistro() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    const activarSiEspera = (reg: ServiceWorkerRegistration) => {
      if (reg.waiting && navigator.serviceWorker.controller) reg.waiting.postMessage("SKIP_WAITING");
    };

    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((reg) => {
        activarSiEspera(reg);
        reg.addEventListener("updatefound", () => {
          const nuevo = reg.installing;
          nuevo?.addEventListener("statechange", () => {
            if (nuevo.state === "installed") activarSiEspera(reg);
          });
        });
      })
      .catch(() => {});
  }, []);

  return null;
}
