"use client";

import { useEffect, useState } from "react";
import { Bell, CalendarPlus, Download } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { navegadorIos, type NavegadorIos } from "@/lib/instalarIos";
import { archivoIcs, enlaceGoogleCalendar, hoyMadrid, HORA_AVISO } from "@/lib/recordatorioRacha";
import PasosIphone from "@/components/PasosIphone";

const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

type Estado =
  | "cargando"
  | "sin-servidor" // faltan las claves en Vercel: solo calendario
  | "no-soportado" // navegador sin notificaciones push
  | "ios-instalar" // iPhone sin instalar: en iOS solo hay push con la app en la pantalla de inicio
  | "bloqueado" // el usuario negó el permiso
  | "activo"
  | "inactivo";

function claveAUint8(base64: string) {
  const relleno = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + relleno).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

function instalada() {
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

async function registro() {
  // En producción lo registra PwaRegistro; aquí se asegura que exista antes de suscribirse.
  return (await navigator.serviceWorker.getRegistration("/")) ?? (await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }));
}

/** Recordatorio diario de la racha: aviso push hacia las 20:00 si aún no has hecho tu lección, o evento en el calendario. */
export default function RecordatorioRacha() {
  const [estado, setEstado] = useState<Estado>("cargando");
  const [ios, setIos] = useState<NavegadorIos | null>(null);
  const [pasos, setPasos] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  useEffect(() => {
    let vivo = true;
    (async () => {
      const n = navegadorIos(navigator.userAgent, navigator.maxTouchPoints);
      let e: Estado;
      if (!VAPID) e = "sin-servidor";
      else if (n && !instalada()) e = "ios-instalar";
      else if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) e = "no-soportado";
      else if (Notification.permission === "denied") e = "bloqueado";
      else {
        const reg = await navigator.serviceWorker.getRegistration("/");
        const sub = await reg?.pushManager.getSubscription();
        e = sub && Notification.permission === "granted" ? "activo" : "inactivo";
      }
      if (vivo) {
        setIos(n);
        setEstado(e);
      }
    })().catch(() => vivo && setEstado("no-soportado"));
    return () => {
      vivo = false;
    };
  }, []);

  async function activar() {
    setOcupado(true);
    setAviso(null);
    try {
      const permiso = await Notification.requestPermission();
      if (permiso !== "granted") {
        setEstado(permiso === "denied" ? "bloqueado" : "inactivo");
        return;
      }
      const reg = await registro();
      await navigator.serviceWorker.ready;
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: claveAUint8(VAPID) }));
      const j = sub.toJSON();
      const { error } = await createClient().rpc("guardar_suscripcion_push", { p_endpoint: j.endpoint, p_p256dh: j.keys?.p256dh, p_auth: j.keys?.auth });
      if (error) {
        await sub.unsubscribe().catch(() => {});
        setAviso("No se ha podido activar ahora. Prueba más tarde o usa el calendario.");
        return;
      }
      setEstado("activo");
      reg.showNotification("Recordatorio activado 🔥", {
        body: `Si hacia las ${HORA_AVISO}:00 aún no has hecho tu lección, te avisamos.`,
        icon: "/icons/icon-192.png",
        badge: "/icons/icon-192.png",
        tag: "finstreak-racha",
      }).catch(() => {});
    } catch {
      setAviso("Este navegador no ha dejado activar los avisos. Usa el calendario.");
    } finally {
      setOcupado(false);
    }
  }

  async function desactivar() {
    setOcupado(true);
    setAviso(null);
    try {
      const reg = await navigator.serviceWorker.getRegistration("/");
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await createClient().rpc("borrar_suscripcion_push", { p_endpoint: sub.endpoint });
        await sub.unsubscribe();
      }
      setEstado("inactivo");
    } catch {
      setAviso("No se ha podido desactivar. Inténtalo de nuevo.");
    } finally {
      setOcupado(false);
    }
  }

  function descargarIcs() {
    const blob = new Blob([archivoIcs(hoyMadrid(), window.location.origin)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), { href: url, download: "finstreak-racha.ics" });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const puedePush = estado === "activo" || estado === "inactivo";
  const textoEstado: Partial<Record<Estado, string>> = {
    "ios-instalar": "En el iPhone, los avisos solo llegan con FinStreak instalada en la pantalla de inicio.",
    bloqueado: "Has bloqueado las notificaciones de FinStreak. Actívalas en los ajustes del navegador o del móvil y vuelve aquí.",
    "no-soportado": "Este navegador no admite avisos. Puedes usar el calendario.",
  };

  return (
    <section
      className="rounded-2xl p-4 border shadow-sm mb-8"
      style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}
      aria-labelledby="recordatorio-racha-titulo"
    >
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <h2 id="recordatorio-racha-titulo" className="font-display font-bold text-base flex items-center gap-2" style={{ color: "var(--text-main)" }}>
            <Bell className="w-4 h-4 text-accent" aria-hidden /> Recordatorio de la racha
          </h2>
          <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
            {puedePush
              ? `Hacia las ${HORA_AVISO}:00, solo si ese día aún no has hecho tu lección. Puedes quitarlo cuando quieras.`
              : `Un aviso cada día hacia las ${HORA_AVISO}:00 para no perder la racha.`}
          </p>
        </div>
        {puedePush && (
          <button
            type="button"
            role="switch"
            aria-checked={estado === "activo"}
            aria-label="Recibir el recordatorio diario de la racha"
            disabled={ocupado}
            onClick={estado === "activo" ? desactivar : activar}
            className={`relative shrink-0 w-12 h-7 rounded-full transition-colors disabled:opacity-60 ${estado === "activo" ? "bg-accent-solid" : "bg-gray-400"}`}
          >
            <span className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white transition-transform ${estado === "activo" ? "translate-x-5" : ""}`} />
          </button>
        )}
      </div>

      {textoEstado[estado] && (
        <p className="text-xs mt-3" style={{ color: "var(--text-secondary)" }}>
          {textoEstado[estado]}{" "}
          {estado === "ios-instalar" && ios && (
            <button type="button" onClick={() => setPasos(true)} className="font-semibold text-accent underline">
              Cómo instalarla
            </button>
          )}
        </p>
      )}
      {aviso && <p className="text-xs mt-2 text-red-500">{aviso}</p>}

      {estado !== "cargando" && estado !== "activo" && (
        <div className="mt-3 flex flex-wrap gap-2">
          <a
            href={enlaceGoogleCalendar(hoyMadrid(), typeof window === "undefined" ? "" : window.location.origin)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold text-accent hover:bg-accent-solid/10"
            style={{ borderColor: "var(--border-mid)" }}
          >
            <CalendarPlus className="w-4 h-4" aria-hidden /> Google Calendar
          </a>
          <button
            type="button"
            onClick={descargarIcs}
            className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold text-accent hover:bg-accent-solid/10"
            style={{ borderColor: "var(--border-mid)" }}
          >
            <Download className="w-4 h-4" aria-hidden /> Calendario del iPhone u otro (.ics)
          </button>
        </div>
      )}

      {pasos && ios && <PasosIphone nav={ios} onCerrar={() => setPasos(false)} />}
    </section>
  );
}
