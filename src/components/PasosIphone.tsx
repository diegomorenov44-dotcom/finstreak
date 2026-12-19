"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Ellipsis, Share, Smartphone, SquarePlus, X } from "lucide-react";
import { dondeCompartir, puedeInstalar, type NavegadorIos } from "@/lib/instalarIos";

/** Hoja con los pasos para instalar FinStreak en iPhone o iPad (iOS no tiene botón de instalar). */
export default function PasosIphone({ nav, onCerrar }: { nav: NavegadorIos; onCerrar: () => void }) {
  const [copiado, setCopiado] = useState(false);
  const ok = puedeInstalar(nav);

  useEffect(() => {
    const esc = (ev: KeyboardEvent) => ev.key === "Escape" && onCerrar();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onCerrar]);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {}
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/60 p-3 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pasos-iphone-titulo"
      onClick={onCerrar}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-gold/25 bg-navy p-5 text-left text-cream shadow-2xl"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gold/15 text-gold" aria-hidden>
            <Smartphone className="h-6 w-6" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="pasos-iphone-titulo" className="font-display text-2xl font-bold leading-tight">
              Instala FinStreak en el iPhone
            </h2>
            <p className="mt-1 text-sm text-cream/75">
              Te queda el icono en la pantalla de inicio y se abre a pantalla completa, como una app. Gratis y sin App Store.
            </p>
          </div>
          <button onClick={onCerrar} aria-label="Cerrar" className="-mr-1 -mt-1 rounded-lg p-1.5 text-cream/60 hover:text-cream">
            <X className="h-5 w-5" />
          </button>
        </div>

        {ok ? (
          <ol className="mt-5 space-y-3.5">
            <Paso n={1} Icono={Share}>
              Pulsa <b className="text-gold">Compartir</b> <Share className="-mt-0.5 inline h-4 w-4 text-gold" aria-hidden /> {dondeCompartir(nav)}.
            </Paso>
            <Paso n={2} Icono={SquarePlus}>
              Baja por la lista y toca <b className="text-gold">«Añadir a pantalla de inicio»</b>{" "}
              <SquarePlus className="-mt-0.5 inline h-4 w-4 text-gold" aria-hidden />. Si no aparece, desliza la lista hacia arriba.
            </Paso>
            <Paso n={3} Icono={Check}>
              Pulsa <b className="text-gold">«Añadir»</b>, arriba a la derecha. Abre FinStreak desde el icono e inicia sesión una vez.
            </Paso>
          </ol>
        ) : nav === "interno" ? (
          <ol className="mt-5 space-y-3.5">
            <Paso n={1} Icono={Ellipsis}>
              Estás dentro de otra app (Instagram, WhatsApp, TikTok…) y desde aquí no se puede instalar. Toca <b className="text-gold">···</b> arriba a la derecha.
            </Paso>
            <Paso n={2} Icono={Share}>
              Elige <b className="text-gold">«Abrir en Safari»</b> o «Abrir en el navegador» y vuelve a pulsar «Instalar en el iPhone».
            </Paso>
          </ol>
        ) : (
          <div className="mt-5 space-y-3 text-sm">
            <p>Desde este navegador no se puede añadir a la pantalla de inicio. Copia la dirección y ábrela en <b className="text-gold">Safari</b>.</p>
            <button onClick={copiar} className="inline-flex items-center gap-2 rounded-xl border border-gold/40 px-4 py-2.5 font-semibold text-gold hover:bg-gold/10">
              {copiado ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />} {copiado ? "Copiada" : "Copiar la dirección"}
            </button>
          </div>
        )}

        <button onClick={onCerrar} className="mt-6 w-full rounded-2xl bg-gold px-4 py-3 font-bold text-ink hover:bg-gold-hover">
          Entendido
        </button>
      </div>
    </div>,
    document.body,
  );
}

function Paso({ n, Icono, children }: { n: number; Icono: typeof Share; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold text-sm font-bold text-ink" aria-hidden>
        {n}
      </span>
      <p className="flex-1 pt-1 text-sm leading-snug">
        <span className="sr-only">Paso {n}: </span>
        {children}
      </p>
      <Icono className="mt-1 h-5 w-5 shrink-0 text-gold/80" aria-hidden />
    </li>
  );
}
