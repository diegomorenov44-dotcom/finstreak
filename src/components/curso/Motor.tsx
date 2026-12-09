"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, Zap, Volume2, VolumeX } from "lucide-react";
import Markdown from "@/components/Markdown";
import AvisoEducativo from "@/components/AvisoEducativo";
import Calculadora from "@/components/calculadoras";
import EjercicioView, { solucion } from "./Ejercicios";
import { sonar, useSonido, vibrar } from "./sonido";
import { esEjercicio } from "@/lib/curso/ejercicios";
import type { Bloque } from "@/lib/curso/types";

interface Props {
  titulo: string;
  subtitulo?: string;
  xp?: number;
  bloques: Bloque[];
  volverHref: string;
  /** Se llama al acertar el último elemento de la cola; `primera` es el resultado del primer intento por índice de bloque. Devuelve un mensaje de error o null si todo fue bien. */
  onTerminar: (aciertosPrimera: number, totalEjercicios: number, primera: Record<number, boolean>) => Promise<string | null>;
  /** Pantalla final, una vez que onTerminar devuelve null. */
  final: (aciertosPrimera: number, totalEjercicios: number) => React.ReactNode;
  etiquetaFinal?: string;
}

interface Item {
  idx: number;
  intento: number;
}

/**
 * Motor estilo Duolingo: recorre los bloques en orden; un ejercicio fallado se vuelve a encolar
 * al final y la sesión no termina hasta acertarlos todos. `aciertos` cuenta solo los acertados a la primera.
 */
export default function Motor({ titulo, subtitulo, xp, bloques, volverHref, onTerminar, final, etiquetaFinal = "Terminar lección" }: Props) {
  const [cola, setCola] = useState<Item[]>(() => bloques.map((_, idx) => ({ idx, intento: 0 })));
  const [pos, setPos] = useState(0);
  const [hechos, setHechos] = useState(0);
  const [primera, setPrimera] = useState<Record<number, boolean>>({});
  const [resultado, setResultado] = useState<boolean | null>(null);
  const [retoHecho, setRetoHecho] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [terminado, setTerminado] = useState(false);
  const [sonido, alternarSonido] = useSonido();

  const totalEjercicios = bloques.filter(esEjercicio).length;
  const aciertos = Object.values(primera).filter(Boolean).length;
  const item = cola[pos];
  const bloque = item ? bloques[item.idx] : undefined;
  const ejercicio = bloque && esEjercicio(bloque) ? bloque : null;

  const puedeAvanzar = !bloque || (ejercicio ? resultado !== null : bloque.tipo === "reto" ? retoHecho : true);
  const esUltimo = pos + 1 >= cola.length && (resultado !== false || !ejercicio);

  function responder(ok: boolean) {
    if (!item || resultado !== null) return;
    setResultado(ok);
    setPrimera((p) => (item.idx in p ? p : { ...p, [item.idx]: ok }));
    sonar(ok ? "ok" : "mal");
    if (!ok) vibrar(120);
  }

  async function continuar() {
    if (!item) return;
    const fallo = ejercicio !== null && resultado === false;
    if (!esUltimo) {
      if (fallo) setCola((c) => [...c, { idx: item.idx, intento: item.intento + 1 }]);
      else setHechos((h) => h + 1);
      setResultado(null);
      setRetoHecho(false);
      setPos(pos + 1);
      return;
    }
    // Último elemento: se queda marcado hasta que el progreso se guarde, para que un fallo de red
    // no devuelva al alumno a la misma pregunta en bucle.
    setGuardando(true);
    setError(null);
    const msg = await onTerminar(aciertos, totalEjercicios, primera);
    setGuardando(false);
    if (msg) {
      setError(msg);
      return;
    }
    setHechos((h) => h + 1);
    sonar("fin");
    setTerminado(true);
  }

  if (terminado) return <>{final(aciertos, totalEjercicios)}</>;

  const pct = Math.min(100, (hechos / Math.max(bloques.length, 1)) * 100);
  const sol = ejercicio && resultado === false ? solucion(ejercicio) : null;
  const explicacion = ejercicio?.explicacion;

  return (
    <div className="max-w-xl mx-auto px-4 pt-5 pb-6">
      <div className="flex items-center gap-3 mb-5">
        <Link href={volverHref} aria-label="Salir" style={{ color: "var(--text-muted)" }}><ArrowLeft className="w-5 h-5" /></Link>
        <div className="flex-1 h-3 rounded-full overflow-hidden" style={{ backgroundColor: "var(--subtle-bg)" }}>
          <div className="h-full bg-accent-solid rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
        <button onClick={alternarSonido} aria-label={sonido ? "Silenciar sonido" : "Activar sonido"} style={{ color: "var(--text-muted)" }}>
          {sonido ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
        </button>
        {xp !== undefined && <span className="flex items-center gap-1 text-sm font-semibold text-accent"><Zap className="w-3.5 h-3.5 fill-accent" />{xp}</span>}
      </div>

      <h1 className="font-display font-bold text-xl" style={{ color: "var(--text-main)" }}>{titulo}</h1>
      {subtitulo && <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>{subtitulo}</p>}
      {!subtitulo && <div className="mb-4" />}

      {bloque && (
        <motion.div key={`${pos}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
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
          {ejercicio && (
            <motion.div animate={resultado === false ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }} transition={{ duration: 0.4 }}>
              <EjercicioView key={`${item.idx}-${item.intento}`} b={ejercicio} intento={item.intento} onResultado={responder} />
              {item.intento > 0 && resultado === null && (
                <p className="mt-4 text-xs" style={{ color: "var(--text-muted)" }}>Repetimos esta para que se te quede.</p>
              )}
            </motion.div>
          )}
        </motion.div>
      )}

      {ejercicio && resultado !== null && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} role="status"
          className="mt-5 rounded-xl p-4 text-sm border-2"
          style={resultado
            ? { backgroundColor: "rgba(22,163,74,0.1)", borderColor: "#16a34a", color: "var(--text-secondary)" }
            : { backgroundColor: "rgba(239,68,68,0.08)", borderColor: "#ef4444", color: "var(--text-secondary)" }}>
          <p className="font-bold text-base mb-1" style={{ color: resultado ? "#16a34a" : "#ef4444" }}>{resultado ? "¡Correcto!" : "No exactamente"}</p>
          {sol && <p className="mb-1 font-medium" style={{ color: "var(--text-main)" }}>Respuesta: {sol}</p>}
          {explicacion}
          {resultado === false && !esUltimo && <p className="mt-2 text-xs" style={{ color: "var(--text-muted)" }}>Volverá a salir al final.</p>}
        </motion.div>
      )}

      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

      <div className="sticky bottom-0 pt-4 pb-2 mt-4" style={{ background: "linear-gradient(to top, var(--app-bg, transparent) 70%, transparent)" }}>
        <button onClick={continuar} disabled={!puedeAvanzar || guardando}
          className="w-full bg-accent-solid hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-colors">
          {guardando ? "Guardando..." : esUltimo ? etiquetaFinal : "Continuar"}
        </button>
      </div>
      <div className="mt-4"><AvisoEducativo compacto /></div>
    </div>
  );
}
