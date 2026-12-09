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
  userId: string;
  yaCompletada: boolean;
  siguienteId: string | null;
}

export default function Reproductor({ leccion, userId, yaCompletada, siguienteId }: Props) {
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
    if (bloque?.tipo === "quiz" && elegida === bloque.correcta) setAciertos((a) => a + 1);
    setElegida(null);
    setRetoHecho(false);
    if (i + 1 < total) { setI(i + 1); return; }
    setGuardando(true);
    setError(null);
    const finalAciertos = aciertos + (bloque?.tipo === "quiz" && elegida === bloque.correcta ? 1 : 0);
    const r = yaCompletada
      ? { xp: 0, repetida: true }
      : await completarLeccion(createClient(), userId, leccion.id, leccion.xp, finalAciertos);
    setGuardando(false);
    if ("error" in r && r.error) { setError("No se pudo guardar tu progreso. Inténtalo de nuevo."); return; }
    setAciertos(finalAciertos);
    setFin({ xp: r.xp, repetida: r.repetida });
    router.refresh();
  }

  if (fin) {
    return (
      <motion.div className="max-w-xl mx-auto px-4 py-12 text-center" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
        <div className="w-20 h-20 rounded-full bg-[#00C853]/15 flex items-center justify-center mx-auto mb-4">
          <Flame className="w-10 h-10 text-[#FF6D00]" />
        </div>
        <h1 className="font-display font-bold text-2xl mb-2" style={{ color: "var(--text-main)" }}>¡Lección completada!</h1>
        <p className="mb-1" style={{ color: "var(--text-secondary)" }}>{leccion.titulo}</p>
        {quizzes > 0 && <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>{aciertos} de {quizzes} preguntas acertadas</p>}
        <p className="inline-flex items-center gap-1 font-bold text-xl text-[#FF6D00] mb-8">
          <Zap className="w-5 h-5 fill-[#FF6D00]" />
          {fin.repetida ? "Ya tenías estos XP" : `+${fin.xp} XP`}
        </p>
        <div className="flex flex-col gap-3">
          {siguienteId && (
            <Link href={`/ruta/${siguienteId}`} className="bg-[#00C853] hover:bg-[#00a844] text-white font-bold py-3 rounded-xl">Siguiente lección</Link>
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
          <div className="h-full bg-[#00C853] transition-all" style={{ width: `${(i / Math.max(total, 1)) * 100}%` }} />
        </div>
        <span className="flex items-center gap-1 text-sm font-semibold text-[#FF6D00]"><Zap className="w-3.5 h-3.5 fill-[#FF6D00]" />{leccion.xp}</span>
      </div>

      <h1 className="font-display font-bold text-xl mb-4" style={{ color: "var(--text-main)" }}>{leccion.titulo}</h1>

      {bloque && (
        <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
          {bloque.tipo === "texto" && <Markdown md={bloque.md} />}

          {bloque.tipo === "calculadora" && <Calculadora id={bloque.id} />}

          {bloque.tipo === "reto" && (
            <div className="rounded-2xl border p-5" style={{ backgroundColor: "var(--card-bg)", borderColor: "#FF6D00" }}>
              <p className="text-xs font-bold text-[#FF6D00] mb-2">RETO</p>
              <p className="font-semibold mb-2" style={{ color: "var(--text-main)" }}>{bloque.enunciado}</p>
              <p className="text-sm mb-4" style={{ color: "var(--text-secondary)" }}>{bloque.accion}</p>
              <label className="flex items-center gap-2 text-sm cursor-pointer" style={{ color: "var(--text-main)" }}>
                <input type="checkbox" checked={retoHecho} onChange={(e) => setRetoHecho(e.target.checked)} className="w-5 h-5 accent-[#00C853]" />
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
                    : esCorrecta ? { borderColor: "#00C853", backgroundColor: "rgba(0,200,83,0.1)" }
                    : k === elegida ? { borderColor: "#ef4444", backgroundColor: "rgba(239,68,68,0.1)" }
                    : { borderColor: "var(--border-light)", opacity: 0.6 };
                  return (
                    <button key={k} disabled={respondida} onClick={() => setElegida(k)}
                      className="w-full text-left rounded-xl border-2 px-4 py-3 flex items-center gap-3 transition-colors"
                      style={{ color: "var(--text-main)", ...estilo }}>
                      <span className="flex-1">{op}</span>
                      {respondida && esCorrecta && <Check className="w-5 h-5 text-[#00C853]" />}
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
          className="w-full bg-[#00C853] hover:bg-[#00a844] disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-colors">
          {guardando ? "Guardando..." : i + 1 < total ? "Continuar" : "Terminar lección"}
        </button>
      </div>
      <div className="mt-6"><AvisoEducativo compacto /></div>
    </div>
  );
}
