"use client";

import { Play } from "lucide-react";
import { CREDITO_MUSICA, EVENTO_VER_VIDEO } from "@/lib/videoBienvenida";

/** Botón del Perfil que reabre el vídeo de presentación, con el crédito de la música. */
export default function VerVideoBienvenida() {
  return (
    <div className="rounded-2xl border p-4" style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
      <button
        onClick={() => window.dispatchEvent(new Event(EVENTO_VER_VIDEO))}
        className="flex items-center gap-2 font-bold text-accent hover:underline"
      >
        <Play className="w-4 h-4" aria-hidden="true" /> Ver vídeo de presentación
      </button>
      <p className="mt-2 text-xs" style={{ color: "var(--text-muted)" }}>
        Música: {CREDITO_MUSICA.texto},{" "}
        <a href={CREDITO_MUSICA.url} target="_blank" rel="noopener noreferrer" className="underline">{CREDITO_MUSICA.web}</a>
      </p>
    </div>
  );
}
