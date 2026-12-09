"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

type EventoInstalar = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const CLAVE = "finstreak-instalar-descartado";

function yaInstalada() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function esIos() {
  const ua = navigator.userAgent;
  return /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
}

/** Navegador interno de Instagram, Facebook, TikTok…: desde ahí no se puede instalar. */
function esNavegadorInterno() {
  return /Instagram|FBAN|FBAV|FB_IAB|musical_ly|TikTok|BytedanceWebview|Line//i.test(navigator.userAgent);
}

/** Botón «Instalar app»: Chrome/Android con beforeinstallprompt; iPhone con un aviso. */
export default function InstalarApp({ className = "" }: { className?: string }) {
  const [evento, setEvento] = useState<EventoInstalar | null>(null);
  const [ios, setIos] = useState(false);
  const [interno, setInterno] = useState(false);
  const [oculto, setOculto] = useState(true); // oculto hasta comprobar en el cliente

  useEffect(() => {
    let descartada = false;
    try {
      descartada = localStorage.getItem(CLAVE) === "1";
    } catch {}
    const instalada = yaInstalada();
    const alAbrir = (e: Event) => {
      e.preventDefault();
      setEvento(e as EventoInstalar);
    };
    const alInstalar = () => setOculto(true);
    window.addEventListener("beforeinstallprompt", alAbrir);
    window.addEventListener("appinstalled", alInstalar);
    queueMicrotask(() => {
      setIos(esIos());
      setInterno(esNavegadorInterno());
      setOculto(descartada || instalada);
    });
    return () => {
      window.removeEventListener("beforeinstallprompt", alAbrir);
      window.removeEventListener("appinstalled", alInstalar);
    };
  }, []);

  if (oculto || (!evento && !ios && !interno)) return null;

  const descartar = () => {
    try {
      localStorage.setItem(CLAVE, "1");
    } catch {}
    setOculto(true);
  };

  const instalar = async () => {
    if (!evento) return;
    await evento.prompt();
    await evento.userChoice;
    setEvento(null);
  };

  return (
    <div
      className={`flex items-center gap-3 rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm ${className}`}
      role="region"
      aria-label="Instalar app"
    >
      <Download className="w-5 h-5 text-gold shrink-0" />
      {interno ? (
        <span className="flex-1">
          Para instalar la app, ábrela en tu navegador: pulsa {ios ? "··· → «Abrir en el navegador externo»" : "⋮ → «Abrir en Chrome»"}.
        </span>
      ) : evento ? (
        <button onClick={instalar} className="font-semibold text-gold hover:underline text-left flex-1">
          Instalar app
        </button>
      ) : (
        <span className="flex-1">Pulsa Compartir → Añadir a pantalla de inicio</span>
      )}
      <button onClick={descartar} aria-label="Descartar" className="opacity-60 hover:opacity-100">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
