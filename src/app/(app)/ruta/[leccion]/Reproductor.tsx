"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Check, X, Zap, Flame } from "lucide-react";
import Markdown from "@/components/Markdown";
import AvisoEducativo from "@/components/AvisoEducativo";
import Calculadora from "@/components/calculadoras";
import { createClient } from "@/lib/supabase/client";
import { completarLeccion } from "@/lib/curso/xp";
import type { Leccion } from "@/lib/curso/types";

interface Props {
  leccion: Leccion;
  yaCompletada: boolean;
  siguienteId: string | null;
}

export default function Reproductor({ leccion, yaCompletada, siguienteId }: Props) {
  const router = useRouter();
  const [i, setI] = useState(0);
  const [elegida, setElegida] = useState<number | null>(null);
  const [retoHecho, setRetoHecho] = useState(false);
  const [aciertos, setAciertos] = useState(0);
  const [fin, setFin] = useState<{ xp: number; repetida: boolean } | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = leccion.bloques.length;
  const quizzes = leccion.bloques.filter((b) => b.tipo === "quiz").length;
  const bloque = leccion.bloques[i];

  // Un quiz exige responder; un reto exige marcarlo; el resto avanza libre.
  const puedeAvanzar =
    !bloque ||
    (bloque.tipo === "quiz" ? elegida !== null : bloque.tipo === "reto" ? retoHecho : true);

  async function avanzar() {
    const acierto = bloque?.tipo === "quiz" && elegida === bloque.correcta ? 1 : 0;
    if (i + 1 < total) {
      setAciertos((a) => a + acierto);
      setElegida(null);
      setRetoHecho(false);
      setI(i + 1);
      return;
    }
    // Último bloque: la respuesta se queda marcada hasta que el progreso se guarde,
    // para que un fallo de red o de servidor no devuelva al alumno a la misma pregunta en bucle.
    setGuardando(true);
    setError(null);
    const finalAciertos = aciertos + acierto;
    const r = yaCompletada
      ? { xp: 0, repetida: true }
      : await completarLeccion(createClient(), leccion.id, finalAciertos);
    setGuardando(false);
    if ("error" in r && r.error) {
      console.error("completar_leccion:", r.error);
      setError("No se pudo guardar tu progreso. Revisa tu conexión y pulsa «Terminar lección» otra vez.");
      return;
    }
    setAciertos(finalAciertos);
    setFin({ xp: r.xp, repetida: r.repetida });
    router.refresh();
  }

  if (fin) {
    return (
      <motion.div className="max-w-xl mx-auto px-4 py-12 text-center" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
        <div className="w-20 h-20 rounded-full bg-accent-solid/15 flex items-center justify-center mx-auto mb-4">
          <Flame className="w-10 h-10 text-accent" />
        </div>
        <h1 className="font-display font-bold text-2xl mb-2" style={{ color: "var(--text-main)" }}>¡Lección completada!</h1>
        <p className="mb-1" style={{ color: "var(--text-secondary)" }}>{leccion.titulo}</p>
        {quizzes > 0 && <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>{aciertos} de {quizzes} preguntas acertadas</p>}
        <p className="inline-flex items-center gap-1 font-bold text-xl text-accent mb-8">
          <Zap className="w-5 h-5 fill-accent" />
          {fin.repetida ? "Ya tenías estos XP" : `+${fin.xp} XP`}
        </p>
        <div className="flex flex-col gap-3">
          {siguienteId && (
            <Link href={`/ruta/${siguienteId}`} className="bg-accent-solid hover:bg-accent-hover text-white font-bold py-3 rounded-xl">Siguiente lección</Link>
          )}
          <Link href="/ruta" className="py-3 rounded-xl border font-medium" style={{ borderColor: "var(--border-light)", color: "var(--text-secondary)" }}>Volver a la ruta</Link>
        </div>
        <div className="mt-8"><AvisoEducativo /></div>
      </motion.div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/ruta" aria-label="Volver a la ruta" style={{ color: "var(--text-muted)" }}><ArrowLeft className="w-5 h-5" /></Link>
        <div className="flex-1 h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: "var(--subtle-bg)" }}>
          <div className="h-full bg-accent-solid transition-all" style={{ width: `${(i / Math.max(total, 1)) * 100}%` }} />
        </div>
        <span className="flex items-center gap-1 text-sm font-semibold text-accent"><Zap className="w-3.5 h-3.5 fill-accent" />{leccion.xp}</span>
      </div>

      <h1 className="font-display font-bold text-xl mb-4" style={{ color: "var(--text-main)" }}>{leccion.titulo}</h1>

      {bloque && (
        <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          {bloque.tipo === "texto" && <Markdown md={bloque.md} />}

          {bloque.tipo === "calculadora" && <Calculadora id={bloque.id} />}

          {bloque.tipo === "reto" && (
            <div className="rounded-2xl border p-5" style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--accent-text)" }}>
              <p className="text-xs font-bold text-accent mb-2">RETO</p>
              <p className="font-semibold mb-2" style={{ color: "var(--text-main)" }}>{bloque.enunciado}</p>
              <p className="text-sm mb-4" style={{ color: "var(--text-secondary)" }}>{bloque.accion}</p>
              <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: "var(--text-main)" }}>
                <input type="checkbox" checked={retoHecho} onChange={(e) => setRetoHecho(e.target.checked)} className="w-5 h-5 accent-accent" />
                Lo haré / lo he hecho
              </label>
            </div>
          )}

          {bloque.tipo === "quiz" && (
            <div>
              <p className="font-semibold mb-4" style={{ color: "var(--text-main)" }}>{bloque.pregunta}</p>
              <div className="space-y-2">
                {bloque.opciones.map((op, k) => {
                  const respondida = elegida !== null;
                  const esCorrecta = k === bloque.correcta;
                  const estilo = !respondida ? { borderColor: "var(--border-light)" }
                    : esCorrecta ? { borderColor: "#16a34a", backgroundColor: "rgba(22,163,74,0.1)" }
                    : k === elegida ? { borderColor: "#ef4444", backgroundColor: "rgba(239,68,68,0.1)" }
                    : { borderColor: "var(--border-light)", opacity: 0.6 };
                  return (
                    <button key={k} disabled={respondida} onClick={() => setElegida(k)}
                      className="w-full text-left rounded-xl border-2 px-4 py-3 flex items-center gap-3 transition-colors"
                      style={{ color: "var(--text-main)", ...estilo }}>
                      <span className="flex-1">{op}</span>
                      {respondida && esCorrecta && <Check className="w-5 h-5 text-accent" />}
                      {respondida && k === elegida && !esCorrecta && <X className="w-5 h-5 text-red-500" />}
                    </button>
                  );
                })}
              </div>
              {elegida !== null && (
                <div className="mt-4 rounded-xl p-4 text-sm" style={{ backgroundColor: "var(--subtle-bg)", color: "var(--text-secondary)" }}>
                  <p className="font-semibold mb-1" style={{ color: "var(--text-main)" }}>{elegida === bloque.correcta ? "¡Correcto!" : "No exactamente"}</p>
                  {bloque.explicacion}
                </div>
              )}
            </div>
          )}
        </motion.div>
      )}

      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

      <div className="mt-8">
        <button onClick={avanzar} disabled={!puedeAvanzar || guardando}
          className="w-full bg-accent-solid hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-colors">
          {guardando ? "Guardando..." : i + 1 < total ? "Continuar" : "Terminar lección"}
        </button>
      </div>
      <div className="mt-6"><AvisoEducativo compacto /></div>
    </div>
  );
}
