"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Rocket, X, Zap } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { parseNumeroEs } from "@/lib/curso/ejercicios";
import { APROBADO_EXAMEN, N_EXAMEN, type DestinoSalto, type PreguntaExamen } from "@/lib/curso/salto";

type Respuesta = number | boolean;

interface Resultado {
  aprobado: boolean;
  aciertos: number;
  total: number;
  convalidadas: number;
  xp: number;
  restantes: number;
  detalle: { l: string; i: number; ok: boolean }[];
}

const BOTON = "w-full text-left rounded-xl border-2 px-4 py-3.5 min-h-12 flex items-center gap-3 transition-colors active:scale-[0.99]";
const NEUTRO = { borderColor: "var(--border-light)" };
const SELECC = { borderColor: "var(--accent-text)", backgroundColor: "var(--subtle-bg)" };

function mensajeError(msg: string): string {
  if (msg.includes("limite de intentos")) return "Ya has hecho 3 exámenes de salto hoy. Vuelve mañana o sigue con la ruta.";
  if (msg.includes("ya superada") || msg.includes("fuera del salto")) return "Tu progreso ha cambiado mientras hacías el examen. Vuelve a la ruta y ábrelo de nuevo.";
  return "No se ha podido corregir el examen. Comprueba la conexión e inténtalo de nuevo.";
}

export default function Examen({ destino, preguntas }: { destino: DestinoSalto; preguntas: PreguntaExamen[] }) {
  const [empezado, setEmpezado] = useState(false);
  const [pos, setPos] = useState(0);
  const [respuestas, setRespuestas] = useState<Record<number, Respuesta>>({});
  const [numero, setNumero] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  const p = preguntas[pos];
  const actual = respuestas[pos];
  const esUltima = pos === preguntas.length - 1;

  function elegir(r: Respuesta) {
    setRespuestas((x) => ({ ...x, [pos]: r }));
  }

  async function enviar(todas: Record<number, Respuesta>) {
    setEnviando(true);
    setError(null);
    const items = preguntas.map((q, k) => ({ l: q.l, i: q.i, r: todas[k] }));
    const { data, error: err } = await createClient().rpc("saltar_a_modulo", { p_destino: destino.primeraLeccion, p_items: items });
    setEnviando(false);
    if (err) return setError(mensajeError(err.message ?? ""));
    setResultado(data as Resultado);
  }

  function siguiente() {
    let todas = respuestas;
    if (p.tipo === "numero") {
      const n = parseNumeroEs(numero);
      if (!Number.isFinite(n)) return setError("Escribe un número (usa coma para los decimales).");
      todas = { ...respuestas, [pos]: n };
      setRespuestas(todas);
    }
    setError(null);
    if (esUltima) return void enviar(todas);
    setNumero("");
    setPos(pos + 1);
  }

  if (!empezado) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12">
        <Link href="/ruta" className="inline-flex items-center gap-1 text-sm mb-6" style={{ color: "var(--text-muted)" }}><ArrowLeft className="w-4 h-4" />Volver a la ruta</Link>
        <div className="w-16 h-16 rounded-full bg-accent-solid/15 flex items-center justify-center mb-4"><Rocket className="w-8 h-8 text-accent" /></div>
        <h1 className="font-display font-bold text-2xl mb-2" style={{ color: "var(--text-main)" }}>Saltar al módulo {destino.moduloN}</h1>
        <p className="font-semibold mb-4" style={{ color: "var(--text-secondary)" }}>{destino.titulo}</p>
        <ul className="space-y-2 text-sm mb-8" style={{ color: "var(--text-secondary)" }}>
          <li>• {N_EXAMEN} preguntas de los módulos que te saltarías. Aprueba con {APROBADO_EXAMEN} aciertos.</li>
          <li>• No verás si aciertas hasta el final, como en un examen.</li>
          <li>• Si apruebas, se abren las {destino.saltadas} lecciones anteriores y siguen saliendo en tu repaso.</li>
          <li>• Máximo 3 intentos al día. Si no apruebas, no pasa nada: sigues donde estabas.</li>
        </ul>
        <button onClick={() => setEmpezado(true)} className="w-full bg-accent-solid hover:bg-accent-hover text-white font-bold py-3.5 rounded-xl">Empezar el examen</button>
      </div>
    );
  }

  if (resultado) {
    const okPorPos = new Map(resultado.detalle.map((d) => [`${d.l}#${d.i}`, d.ok]));
    return (
      <div className="max-w-xl mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-full bg-accent-solid/15 flex items-center justify-center mx-auto mb-4">
            {resultado.aprobado ? <Rocket className="w-10 h-10 text-accent" /> : <X className="w-10 h-10 text-red-500" />}
          </div>
          <h1 className="font-display font-bold text-2xl mb-2" style={{ color: "var(--text-main)" }}>
            {resultado.aprobado ? `¡Saltas al módulo ${destino.moduloN}!` : "Esta vez no ha llegado"}
          </h1>
          <p style={{ color: "var(--text-secondary)" }}>{resultado.aciertos} de {resultado.total} aciertos (necesitabas {APROBADO_EXAMEN}).</p>
          {resultado.aprobado && (
            <p className="text-sm mt-2" style={{ color: "var(--text-muted)" }}>
              {resultado.convalidadas} lecciones convalidadas. Lo que fallaste volverá mañana en tu repaso.
            </p>
          )}
          {!resultado.aprobado && (
            <p className="text-sm mt-2" style={{ color: "var(--text-muted)" }}>
              {resultado.restantes > 0 ? `Te quedan ${resultado.restantes} intentos hoy. ` : "Mañana puedes volver a intentarlo. "}
              Prueba a saltar a un módulo anterior o sigue la ruta.
            </p>
          )}
          {resultado.xp > 0 && <p className="mt-3 flex items-center justify-center gap-1 font-semibold text-accent"><Zap className="w-4 h-4 fill-accent" />+{resultado.xp} XP</p>}
        </div>
        <ul className="space-y-2 mb-8">
          {preguntas.map((q) => {
            const ok = okPorPos.get(`${q.l}#${q.i}`);
            return (
              <li key={`${q.l}#${q.i}`} className="flex items-start gap-3 rounded-xl border px-3 py-2 text-sm"
                style={{ borderColor: "var(--border-light)", backgroundColor: "var(--card-bg)", color: "var(--text-secondary)" }}>
                {ok ? <Check className="w-4 h-4 mt-0.5 text-accent shrink-0" /> : <X className="w-4 h-4 mt-0.5 text-red-500 shrink-0" />}
                <span><span className="text-xs" style={{ color: "var(--text-muted)" }}>{q.modulo} · </span>{q.texto}</span>
              </li>
            );
          })}
        </ul>
        <Link href="/ruta" className="block text-center bg-accent-solid hover:bg-accent-hover text-white font-bold py-3.5 rounded-xl">Volver a la ruta</Link>
      </div>
    );
  }

  const listo = p.tipo === "numero" ? numero.trim() !== "" : actual !== undefined;
  const [antes, ...resto] = p.tipo === "huecos" ? p.texto.split("___") : [p.texto];

  return (
    <div className="max-w-xl mx-auto px-4 pt-5 pb-6">
      <div className="flex items-center gap-3 mb-5">
        <Link href="/ruta" aria-label="Salir" style={{ color: "var(--text-muted)" }}><ArrowLeft className="w-5 h-5" /></Link>
        <div className="flex-1 h-3 rounded-full overflow-hidden" style={{ backgroundColor: "var(--subtle-bg)" }}>
          <div className="h-full bg-accent-solid rounded-full transition-all duration-500" style={{ width: `${(pos / preguntas.length) * 100}%` }} />
        </div>
        <span className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>{pos + 1}/{preguntas.length}</span>
      </div>
      <p className="text-xs mb-2" style={{ color: "var(--text-muted)" }}>Examen de salto · {p.modulo}</p>

      {p.tipo === "huecos" ? (
        <p className="font-semibold text-lg mb-5 leading-loose" style={{ color: "var(--text-main)" }}>
          {antes}
          <span className="inline-block min-w-20 mx-1 px-2 text-center border-b-2 border-dashed" style={{ borderColor: "var(--accent-text)" }}>
            {typeof actual === "number" ? p.opciones[actual] : " "}
          </span>
          {resto.join("___")}
        </p>
      ) : (
        <p className="font-semibold text-lg mb-4 leading-snug" style={{ color: "var(--text-main)" }}>{p.texto}</p>
      )}

      {(p.tipo === "quiz" || p.tipo === "huecos") && (
        <div className="space-y-2.5">
          {p.opciones.map((op, k) => (
            <button key={k} onClick={() => elegir(k)} className={BOTON} style={{ color: "var(--text-main)", ...(actual === k ? SELECC : NEUTRO) }}>
              <span className="flex-1">{op}</span>
            </button>
          ))}
        </div>
      )}
      {p.tipo === "vf" && (
        <div className="grid grid-cols-2 gap-3">
          {[true, false].map((v) => (
            <button key={String(v)} onClick={() => elegir(v)} className={`${BOTON} justify-center font-semibold`}
              style={{ color: "var(--text-main)", ...(actual === v ? SELECC : NEUTRO) }}>
              {v ? "Verdadero" : "Falso"}
            </button>
          ))}
        </div>
      )}
      {p.tipo === "numero" && (
        <div className="flex items-center gap-2">
          <input inputMode="decimal" value={numero} onChange={(e) => setNumero(e.target.value)} placeholder="Tu respuesta"
            className="flex-1 rounded-xl border-2 px-4 py-3 text-lg" style={{ borderColor: "var(--border-light)", backgroundColor: "var(--card-bg)", color: "var(--text-main)" }} />
          {p.unidad && <span style={{ color: "var(--text-muted)" }}>{p.unidad}</span>}
        </div>
      )}

      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

      <div className="sticky bottom-0 pt-4 pb-2 mt-6">
        <button onClick={siguiente} disabled={!listo || enviando}
          className="w-full bg-accent-solid hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-colors">
          {enviando ? "Corrigiendo..." : esUltima ? "Entregar examen" : "Siguiente"}
        </button>
      </div>
    </div>
  );
}
