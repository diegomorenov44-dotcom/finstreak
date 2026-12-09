"use client";

import { useMemo, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { barajar, formatoNumeroEs, numeroCorrecto, parseNumeroEs } from "@/lib/curso/ejercicios";
import type { Ejercicio } from "@/lib/curso/types";

const OK = { borderColor: "#16a34a", backgroundColor: "rgba(22,163,74,0.12)" };
const MAL = { borderColor: "#ef4444", backgroundColor: "rgba(239,68,68,0.12)" };
const NEUTRO = { borderColor: "var(--border-light)" };
const ATENUADO = { borderColor: "var(--border-light)", opacity: 0.55 };
const SELECC = { borderColor: "var(--accent-text)", backgroundColor: "var(--subtle-bg)" };

const BOTON = "w-full text-left rounded-xl border-2 px-4 py-3.5 min-h-12 flex items-center gap-3 transition-colors active:scale-[0.99]";
const COMPROBAR = "w-full mt-5 bg-accent-solid hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3.5 rounded-xl transition-colors";

interface Props {
  b: Ejercicio;
  /** Cambia en cada reintento, para barajar distinto. */
  intento: number;
  onResultado: (ok: boolean) => void;
}

function Titulo({ children }: { children: React.ReactNode }) {
  return <p className="font-semibold text-lg mb-4 leading-snug" style={{ color: "var(--text-main)" }}>{children}</p>;
}

/** quiz, vf y huecos: se responde con un toque. */
function Opciones({ opciones, correcta, onResultado }: { opciones: string[]; correcta: number; onResultado: (ok: boolean) => void }) {
  const [elegida, setElegida] = useState<number | null>(null);
  const respondida = elegida !== null;
  return (
    <div className="space-y-2.5">
      {opciones.map((op, k) => {
        const estilo = !respondida ? NEUTRO : k === correcta ? OK : k === elegida ? MAL : ATENUADO;
        return (
          <button key={k} disabled={respondida} style={{ color: "var(--text-main)", ...estilo }} className={BOTON}
            onClick={() => { setElegida(k); onResultado(k === correcta); }}>
            <span className="flex-1">{op}</span>
            {respondida && k === correcta && <Check className="w-5 h-5 text-accent" />}
            {respondida && k === elegida && k !== correcta && <X className="w-5 h-5 text-red-500" />}
          </button>
        );
      })}
    </div>
  );
}

function Huecos({ b, onResultado }: { b: Extract<Ejercicio, { tipo: "huecos" }>; onResultado: (ok: boolean) => void }) {
  const [elegida, setElegida] = useState<number | null>(null);
  const respondida = elegida !== null;
  const [antes, ...resto] = b.frase.split("___");
  const despues = resto.join("___");
  const estiloHueco = !respondida ? { borderColor: "var(--accent-text)" } : elegida === b.correcta ? OK : MAL;
  return (
    <div>
      <p className="font-semibold text-lg mb-5 leading-loose" style={{ color: "var(--text-main)" }}>
        {antes}
        <span className="inline-block min-w-20 mx-1 px-2 text-center border-b-2 border-dashed align-baseline" style={estiloHueco}>
          {respondida ? b.opciones[elegida] : "\u00a0"}
        </span>
        {despues}
      </p>
      <div className="space-y-2.5">
        {b.opciones.map((op, k) => (
          <button key={k} disabled={respondida} className={BOTON} style={{ color: "var(--text-main)", ...(respondida && k !== elegida ? ATENUADO : NEUTRO) }}
            onClick={() => { setElegida(k); onResultado(k === b.correcta); }}>
            {op}
          </button>
        ))}
      </div>
    </div>
  );
}

function Ordenar({ b, intento, onResultado }: { b: Extract<Ejercicio, { tipo: "ordenar" }>; intento: number; onResultado: (ok: boolean) => void }) {
  const piezas = useMemo(() => barajar(b.pasos, `${b.enunciado}|${intento}`), [b, intento]);
  const [orden, setOrden] = useState<number[]>([]);
  const [hecho, setHecho] = useState<boolean | null>(null);
  const comprobar = () => {
    const ok = orden.every((p, i) => piezas[p] === b.pasos[i]);
    setHecho(ok);
    onResultado(ok);
  };
  return (
    <div>
      <Titulo>{b.enunciado}</Titulo>
      <p className="text-xs mb-2" style={{ color: "var(--text-muted)" }}>Toca los pasos en el orden correcto. Toca uno colocado para quitarlo.</p>
      <ol className="space-y-2 mb-4 min-h-14 rounded-xl border-2 border-dashed p-2" style={{ borderColor: "var(--border-light)" }}>
        {orden.map((p, pos) => (
          <li key={p}>
            <button disabled={hecho !== null} onClick={() => setOrden(orden.filter((x) => x !== p))}
              className="w-full text-left rounded-lg border-2 px-3 py-2.5 flex gap-2 min-h-11"
              style={{ color: "var(--text-main)", ...(hecho === null ? SELECC : piezas[p] === b.pasos[pos] ? OK : MAL) }}>
              <span className="font-bold text-accent">{pos + 1}</span><span>{piezas[p]}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="space-y-2">
        {piezas.map((t, p) => orden.includes(p) ? null : (
          <button key={p} disabled={hecho !== null} onClick={() => setOrden([...orden, p])}
            className="w-full text-left rounded-lg border-2 px-3 py-2.5 min-h-11" style={{ color: "var(--text-main)", ...NEUTRO }}>
            {t}
          </button>
        ))}
      </div>
      {hecho === null && (
        <button className={COMPROBAR} disabled={orden.length !== piezas.length} onClick={comprobar}>Comprobar</button>
      )}
    </div>
  );
}

function Parejas({ b, intento, onResultado }: { b: Extract<Ejercicio, { tipo: "parejas" }>; intento: number; onResultado: (ok: boolean) => void }) {
  const derecha = useMemo(() => barajar(b.pares.map((p, k) => ({ k, t: p[1] })), `${b.enunciado}|${intento}`), [b, intento]);
  const [sel, setSel] = useState<number | null>(null);
  const [hechas, setHechas] = useState<number[]>([]);
  const [error, setError] = useState<{ l: number; r: number } | null>(null);
  const fallo = useRef(false);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  const tocaDerecha = (k: number) => {
    if (sel === null || error) return;
    if (k === sel) {
      const nuevas = [...hechas, k];
      setHechas(nuevas);
      setSel(null);
      if (nuevas.length === b.pares.length) onResultado(!fallo.current);
    } else {
      fallo.current = true;
      setError({ l: sel, r: k });
      if (temporizador.current) clearTimeout(temporizador.current);
      temporizador.current = setTimeout(() => { setError(null); setSel(null); }, 700);
    }
  };
  const casilla = "w-full text-left rounded-xl border-2 px-3 py-3 min-h-14 text-sm transition-colors";
  return (
    <div>
      <Titulo>{b.enunciado}</Titulo>
      <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>Toca un concepto y después su pareja.</p>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="space-y-2.5">
          {b.pares.map((p, k) => (
            <button key={k} disabled={hechas.includes(k)} onClick={() => !error && setSel(k)} className={casilla}
              style={{ color: "var(--text-main)", ...(hechas.includes(k) ? { ...OK, opacity: 0.6 } : error?.l === k ? MAL : sel === k ? SELECC : NEUTRO) }}>
              {p[0]}
            </button>
          ))}
        </div>
        <div className="space-y-2.5">
          {derecha.map((d) => (
            <button key={d.k} disabled={hechas.includes(d.k)} onClick={() => tocaDerecha(d.k)} className={casilla}
              style={{ color: "var(--text-main)", ...(hechas.includes(d.k) ? { ...OK, opacity: 0.6 } : error?.r === d.k ? MAL : NEUTRO) }}>
              {d.t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Numero({ b, onResultado }: { b: Extract<Ejercicio, { tipo: "numero" }>; onResultado: (ok: boolean) => void }) {
  const [texto, setTexto] = useState("");
  const [hecho, setHecho] = useState<boolean | null>(null);
  const valido = Number.isFinite(parseNumeroEs(texto));
  const comprobar = () => {
    if (!valido || hecho !== null) return;
    const ok = numeroCorrecto(b, texto);
    setHecho(ok);
    onResultado(ok);
  };
  return (
    <div>
      <Titulo>{b.pregunta}</Titulo>
      <div className="flex items-center gap-2">
        <input value={texto} onChange={(e) => setTexto(e.target.value)} disabled={hecho !== null} inputMode="decimal" autoComplete="off"
          placeholder="Tu respuesta" aria-label="Tu respuesta"
          onKeyDown={(e) => e.key === "Enter" && comprobar()}
          className="flex-1 min-w-0 rounded-xl border-2 px-4 py-3 text-lg bg-transparent outline-none focus:border-[var(--accent-text)]"
          style={{ color: "var(--text-main)", ...(hecho === null ? NEUTRO : hecho ? OK : MAL) }} />
        {b.unidad && <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>{b.unidad}</span>}
      </div>
      <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>Puedes usar coma decimal (3,5) y punto de miles (1.200).</p>
      {hecho === null && <button className={COMPROBAR} disabled={!valido} onClick={comprobar}>Comprobar</button>}
    </div>
  );
}

export default function EjercicioView({ b, intento, onResultado }: Props) {
  switch (b.tipo) {
    case "quiz":
      return <div><Titulo>{b.pregunta}</Titulo><Opciones opciones={b.opciones} correcta={b.correcta} onResultado={onResultado} /></div>;
    case "vf":
      return <div><Titulo>{b.afirmacion}</Titulo><Opciones opciones={["Verdadero", "Falso"]} correcta={b.correcta ? 0 : 1} onResultado={onResultado} /></div>;
    case "huecos":
      return <Huecos b={b} onResultado={onResultado} />;
    case "ordenar":
      return <Ordenar b={b} intento={intento} onResultado={onResultado} />;
    case "parejas":
      return <Parejas b={b} intento={intento} onResultado={onResultado} />;
    case "numero":
      return <Numero b={b} onResultado={onResultado} />;
  }
}

/** Texto con la solución, para mostrar al fallar los ejercicios cuya solución no se ve en pantalla. */
export function solucion(b: Ejercicio): string | null {
  if (b.tipo === "ordenar") return b.pasos.map((p, i) => `${i + 1}. ${p}`).join("  ·  ");
  if (b.tipo === "numero") return formatoNumeroEs(b.respuesta, b.unidad) + (b.tolerancia ? ` (± ${formatoNumeroEs(b.tolerancia)})` : "");
  if (b.tipo === "parejas") return b.pares.map((p) => `${p[0]} = ${p[1]}`).join("  ·  ");
  return null;
}
