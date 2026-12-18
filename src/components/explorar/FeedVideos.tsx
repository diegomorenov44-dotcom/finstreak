"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, BookOpen } from "lucide-react";

export interface VideoFeed {
  id: string;
  titulo: string;
  tema: string;
  duracionSeg: number | null;
  ejemplo: boolean;
  leccion: { id: string; titulo: string } | null;
}

const dur = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

/**
 * Feed vertical con scroll-snap. Solo el vídeo visible monta su iframe (youtube-nocookie, SIN autoplay:
 * el alumno pulsa play dentro del reproductor). Los demás muestran un marcador ligero.
 */
export default function FeedVideos({ videos }: { videos: VideoFeed[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [activo, setActivo] = useState(0);

  useEffect(() => {
    const cont = scroller.current;
    if (!cont) return;
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting && e.intersectionRatio >= 0.6) setActivo(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { root: cont, threshold: [0.6] },
    );
    cont.querySelectorAll("[data-i]").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [videos.length]);

  const ir = useCallback((i: number) => {
    const el = scroller.current?.querySelector<HTMLElement>(`[data-i="${i}"]`);
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el?.scrollIntoView({ behavior: reducido ? "auto" : "smooth", block: "start" });
  }, []);

  return (
    <div className="relative">
      <div
        ref={scroller}
        tabIndex={0}
        role="region"
        aria-label="Feed de vídeos. Desplázate o usa las flechas arriba y abajo."
        className="h-[calc(100dvh-13rem)] md:h-[calc(100dvh-12rem)] min-h-[420px] overflow-y-auto snap-y snap-mandatory overscroll-contain rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ outlineColor: "var(--accent-text)", scrollbarWidth: "none" }}
      >
        {videos.map((v, i) => {
          const visible = i === activo;
          return (
            <section key={v.id + i} data-i={i} aria-label={`Vídeo ${i + 1} de ${videos.length}: ${v.titulo}`} className="snap-start snap-always h-full flex flex-col items-center justify-center gap-3 px-2">
              <div className="relative h-[72%] max-h-[640px] aspect-[9/16] max-w-full rounded-2xl overflow-hidden bg-navy-deep border" style={{ borderColor: "var(--border-mid)" }}>
                {visible && !v.ejemplo ? (
                  <iframe
                    title={v.titulo}
                    src={`https://www.youtube-nocookie.com/embed/${v.id}?rel=0&playsinline=1&modestbranding=1`}
                    allow="encrypted-media; picture-in-picture; fullscreen"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    className="absolute inset-0 w-full h-full"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 text-gray-300 text-sm">
                    {v.ejemplo ? (
                      <>
                        <span className="px-2 py-0.5 mb-2 rounded font-mono text-[10px] font-bold uppercase tracking-wider bg-gold text-ink">Ejemplo</span>
                        <p>Vídeo de marcador. Sustitúyelo en <code>content/videos.json</code> por un Short real.</p>
                      </>
                    ) : (
                      <p>Se carga al llegar aquí.</p>
                    )}
                  </div>
                )}
              </div>
              <div className="w-full max-w-sm text-center space-y-1.5">
                <p className="font-mono text-[11px] uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>
                  {v.tema}{v.duracionSeg ? ` · ${dur(v.duracionSeg)}` : ""}
                </p>
                <h2 className="font-semibold leading-snug" style={{ color: "var(--text-main)" }}>{v.titulo}</h2>
                {v.leccion && (
                  <Link href={`/ruta/${v.leccion.id}`} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-accent-solid text-white hover:bg-accent-hover transition-colors">
                    <BookOpen className="w-4 h-4" aria-hidden="true" /> Ir a la lección
                  </Link>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {videos.length > 1 && (
        <div className="absolute right-1 top-1/2 -translate-y-1/2 flex flex-col gap-2">
          <button type="button" onClick={() => ir(Math.max(0, activo - 1))} disabled={activo === 0} aria-label="Vídeo anterior"
            className="p-2 rounded-full border disabled:opacity-30" style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-mid)", color: "var(--text-main)" }}>
            <ChevronUp className="w-5 h-5" />
          </button>
          <button type="button" onClick={() => ir(Math.min(videos.length - 1, activo + 1))} disabled={activo === videos.length - 1} aria-label="Vídeo siguiente"
            className="p-2 rounded-full border disabled:opacity-30" style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-mid)", color: "var(--text-main)" }}>
            <ChevronDown className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
