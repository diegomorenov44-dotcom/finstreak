"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Volume2, VolumeX, X } from "lucide-react";
import {
  CLAVE_VIDEO, CREDITO_MUSICA, EVENTO_VER_VIDEO, debeMostrar, elegirFuente, type FuenteVideo,
} from "@/lib/videoBienvenida";

/**
 * Vídeo de bienvenida. Sale solo la primera vez (localStorage) y se reabre con el evento EVENTO_VER_VIDEO
 * (botón «Ver vídeo de presentación» del Perfil). Va por encima de todo: primero el vídeo, luego lo demás.
 */
export default function VideoBienvenida() {
  const [fuente, setFuente] = useState<FuenteVideo | null>(null); // null = cerrado
  const [sinMovimiento, setSinMovimiento] = useState(false);
  const [sonido, setSonido] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const saltar = useRef<HTMLButtonElement>(null);

  const abrir = useCallback(() => {
    setSinMovimiento(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setSonido(false);
    setFuente(elegirFuente(window.innerWidth, window.innerHeight));
  }, []);

  const cerrar = useCallback(() => {
    video.current?.pause();
    setFuente(null);
  }, []);

  // Primera vez: se marca al abrirlo, así no reaparece aunque se recargue a mitad.
  useEffect(() => {
    let guardado: string | null = null;
    try { guardado = localStorage.getItem(CLAVE_VIDEO); } catch {}
    if (debeMostrar(guardado)) {
      try { localStorage.setItem(CLAVE_VIDEO, "1"); } catch {}
      queueMicrotask(abrir);
    }
    window.addEventListener(EVENTO_VER_VIDEO, abrir);
    return () => window.removeEventListener(EVENTO_VER_VIDEO, abrir);
  }, [abrir]);

  useEffect(() => {
    if (!fuente) return;
    const previo = document.activeElement as HTMLElement | null;
    saltar.current?.focus();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && cerrar();
    window.addEventListener("keydown", esc);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", esc);
      document.body.style.overflow = overflow;
      previo?.focus?.();
    };
  }, [fuente, cerrar]);

  // React solo lee `muted` al crear el elemento: el sonido se cambia sobre el propio <video>.
  const alternarSonido = () => {
    const nuevo = !sonido;
    if (video.current) video.current.muted = !nuevo;
    setSonido(nuevo);
  };

  if (!fuente) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-ink/95 p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Vídeo de bienvenida a FinStreak"
    >
      <div className="absolute right-3 top-3 z-10" style={{ marginTop: "env(safe-area-inset-top)" }}>
        <button
          ref={saltar}
          onClick={cerrar}
          className="flex items-center gap-1.5 rounded-full bg-gold px-4 py-2.5 text-sm font-bold text-ink shadow-lg hover:bg-gold-hover"
        >
          <X className="h-4 w-4" aria-hidden="true" /> Saltar
        </button>
      </div>

      <div className="relative flex min-h-0 w-full flex-1 items-center justify-center">
        <video
          ref={video}
          key={fuente.src}
          className="max-h-full max-w-full rounded-2xl bg-navy"
          src={fuente.src}
          poster={fuente.poster}
          preload="none"
          autoPlay={!sinMovimiento}
          muted
          playsInline
          controls={sinMovimiento}
          onEnded={cerrar}
          aria-label="Presentación de FinStreak"
        />
        {!sinMovimiento && (
          <button
            onClick={alternarSonido}
            aria-label={sonido ? "Silenciar" : "Activar sonido"}
            aria-pressed={sonido}
            className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-ink/70 px-3 py-2 text-sm font-semibold text-cream hover:bg-ink"
          >
            {sonido ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
            {sonido ? "Sonido" : "Activar sonido"}
          </button>
        )}
      </div>

      <p className="mt-2 text-center text-[11px] text-cream/60">
        Música: {CREDITO_MUSICA.texto},{" "}
        <a href={CREDITO_MUSICA.url} target="_blank" rel="noopener noreferrer" className="underline">
          {CREDITO_MUSICA.web}
        </a>
      </p>
    </div>,
    document.body,
  );
}
