import { Mrs_Saint_Delafield } from "next/font/google";
import type { DatosDiploma } from "@/lib/curso/diploma";

// Letra manuscrita provisional para la firma, hasta tener la firma escaneada de Diego (FIRMA_IMG).
const manuscrita = Mrs_Saint_Delafield({ subsets: ["latin"], weight: "400" });

const NAVY = "#1c2333";
const ORO = "#c9a84c";
const ORO_OSCURO = "#7a5f12";
const CREMA = "#f6f1e7";
const NIVEL = { basico: "básico", intermedio: "intermedio", avanzado: "avanzado" } as const;

interface Props {
  d: DatosDiploma;
  fechaTexto: string;
  firmante: { nombre: string; cargo: string };
  firmaImg: string | null;
  muestra?: boolean;
}

/**
 * Diploma A4 apaisado. Todas las medidas van en `cqw` (1 % del ancho del diploma),
 * así se ve igual en el móvil, en el ordenador y al imprimir en PDF.
 */
export default function Diploma({ d, fechaTexto, firmante, firmaImg, muestra }: Props) {
  const horas = Number.isInteger(d.horas) ? d.horas : d.horas.toLocaleString("es-ES", { maximumFractionDigits: 1 });
  return (
    <div className="diploma" style={{ containerType: "inline-size", width: "100%", aspectRatio: "297 / 210", position: "relative" }}>
      <div style={{ position: "absolute", inset: 0, background: NAVY, padding: "1.6cqw", boxShadow: "0 2cqw 5cqw rgba(10,10,15,.25)" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", background: CREMA, overflow: "hidden" }}>
          {/* Marcos dorados */}
          <div style={{ position: "absolute", inset: "1.1cqw", border: `0.18cqw solid ${ORO}` }} />
          <div style={{ position: "absolute", inset: "1.6cqw", border: `0.06cqw solid ${ORO}` }} />
          {(["tl", "tr", "bl", "br"] as const).map((c) => <Esquina key={c} pos={c} />)}

          {/* Marca de agua: las barras del logo */}
          <svg viewBox="0 0 64 64" aria-hidden style={{ position: "absolute", left: "50%", top: "52%", width: "38cqw", transform: "translate(-50%,-50%)", opacity: 0.045 }}>
            <Barras color={NAVY} />
          </svg>
          {muestra && (
            <div aria-hidden style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%) rotate(-18deg)", fontFamily: "var(--font-playfair)", fontWeight: 900, fontSize: "13cqw", letterSpacing: "0.1em", color: "rgba(201,168,76,.16)", whiteSpace: "nowrap", pointerEvents: "none" }}>
              MUESTRA
            </div>
          )}

          <div style={{ position: "relative", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", padding: "3.4cqw 6cqw 2.4cqw", color: NAVY, textAlign: "center" }}>
            {/* Cabecera */}
            <div style={{ display: "flex", alignItems: "center", gap: "1cqw" }}>
              <svg viewBox="0 0 64 64" style={{ width: "3.6cqw", height: "3.6cqw" }} aria-hidden>
                <rect width="64" height="64" rx="12" fill={NAVY} />
                <Barras color={ORO} />
              </svg>
              <span style={{ fontFamily: "var(--font-dm-mono)", fontWeight: 500, fontSize: "1.05cqw", letterSpacing: "0.38em" }}>ARQUITECTURA FINANCIERA</span>
            </div>

            <h1 style={{ fontFamily: "var(--font-playfair)", fontWeight: 900, fontSize: "5.6cqw", lineHeight: 1, margin: "1.6cqw 0 0.5cqw", letterSpacing: "0.02em" }}>Diploma</h1>
            <p style={{ fontFamily: "var(--font-dm-mono)", fontSize: "0.95cqw", letterSpacing: "0.34em", color: ORO_OSCURO, margin: 0 }}>DE ACREDITACIÓN DE CONOCIMIENTOS</p>
            <Separador />

            <p style={{ fontFamily: "var(--font-playfair)", fontStyle: "italic", fontSize: "1.45cqw", color: "#4b5263", margin: "0.4cqw 0 0" }}>Arquitectura Financiera certifica que</p>
            <p style={{ fontFamily: "var(--font-playfair)", fontStyle: "italic", fontWeight: 700, fontSize: d.nombre.length > 28 ? "3.3cqw" : "4.3cqw", lineHeight: 1.15, margin: "0.6cqw 0 0", padding: "0 4cqw 0.5cqw", borderBottom: `0.1cqw solid ${ORO}`, minWidth: "40cqw" }}>
              {d.nombre}
            </p>

            <p style={{ fontSize: "1.3cqw", lineHeight: 1.55, maxWidth: "70cqw", margin: "1.4cqw 0 0", color: "#2a3142" }}>
              ha completado y superado el <strong>Módulo {d.moduloN}: «{d.moduloTitulo}»</strong> del curso <em>{d.cursoTitulo}</em>,
              de nivel {NIVEL[d.nivel] ?? d.nivel}, con {d.lecciones} lecciones y ejercicios evaluados ({horas} h de formación)
              {d.competencias.length ? ", y acredita que es capaz de:" : "."}
            </p>
            {d.competencias.length > 0 && (
              <ul style={{ listStyle: "none", padding: 0, margin: "1.2cqw 0 0", display: "grid", gap: "0.6cqw", maxWidth: "66cqw", textAlign: "left" }}>
                {d.competencias.map((c) => (
                  <li key={c} style={{ display: "flex", gap: "0.8cqw", alignItems: "baseline", fontSize: "1.12cqw", lineHeight: 1.4, color: "#2a3142" }}>
                    <span style={{ color: ORO, fontSize: "0.9cqw", transform: "translateY(-0.1cqw)" }}>◆</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Pie: fecha · sello · firma */}
            <div style={{ marginTop: "auto", width: "100%", display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "end", gap: "3cqw" }}>
              <Bloque titulo="Fecha de emisión" sub={`Curso ${d.cursoTitulo}`}>{fechaTexto}</Bloque>
              <Sello n={d.moduloN} />
              <Bloque titulo={firmante.nombre} sub={firmante.cargo}>
                {firmaImg
                  // eslint-disable-next-line @next/next/no-img-element -- imagen local pequeña; next/image no aporta nada al imprimir
                  ? <img src={firmaImg} alt={`Firma de ${firmante.nombre}`} style={{ height: "5cqw", objectFit: "contain" }} />
                  : <span className={manuscrita.className} style={{ fontSize: "4.4cqw", lineHeight: 0.9, color: "#1d2a52" }}>{firmante.nombre}</span>}
              </Bloque>
            </div>

            <p style={{ fontFamily: "var(--font-dm-mono)", fontSize: "0.72cqw", letterSpacing: "0.06em", color: "#6b7280", margin: "1.6cqw 0 0" }}>
              {d.codigo ? <>Código {d.codigo} · verificable en app.arquitecturafinancieralife.es/verificar · </> : null}
              Formación no reglada de carácter educativo (FinStreak). No es un título oficial.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Bloque({ titulo, sub, children }: { titulo: string; sub?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ minHeight: "5cqw", display: "flex", alignItems: "flex-end", justifyContent: "center", fontFamily: "var(--font-playfair)", fontSize: "1.5cqw" }}>{children}</div>
      <div style={{ width: "100%", maxWidth: "24cqw", borderTop: `0.08cqw solid ${NAVY}`, marginTop: "0.5cqw", paddingTop: "0.5cqw", fontFamily: "var(--font-dm-mono)", fontSize: "0.82cqw", letterSpacing: "0.08em", textTransform: "uppercase", color: "#4b5263" }}>
        {titulo}
        {sub && <div style={{ fontSize: "0.72cqw", letterSpacing: "0.05em", marginTop: "0.2cqw", textTransform: "none" }}>{sub}</div>}
      </div>
    </div>
  );
}

function Barras({ color }: { color: string }) {
  return (
    <g fill={color}>
      <rect x="10" y="28" width="6" height="24" /><rect x="18" y="24" width="6" height="28" /><rect x="26" y="18" width="6" height="34" />
      <rect x="34" y="25" width="6" height="27" /><rect x="42" y="14" width="6" height="38" /><rect x="50" y="10" width="6" height="42" />
      <rect x="8" y="53" width="50" height="3" />
    </g>
  );
}

function Separador() {
  return (
    <svg viewBox="0 0 200 12" style={{ width: "18cqw", margin: "1cqw 0 0.6cqw" }} aria-hidden>
      <line x1="0" y1="6" x2="86" y2="6" stroke={ORO} strokeWidth="1" />
      <line x1="114" y1="6" x2="200" y2="6" stroke={ORO} strokeWidth="1" />
      <path d="M100 0 L106 6 L100 12 L94 6 Z" fill={ORO} />
      <circle cx="88" cy="6" r="1.6" fill={ORO} /><circle cx="112" cy="6" r="1.6" fill={ORO} />
    </svg>
  );
}

function Esquina({ pos }: { pos: "tl" | "tr" | "bl" | "br" }) {
  const rot = { tl: 0, tr: 90, br: 180, bl: 270 }[pos];
  const lado = { tl: { left: "2.3cqw", top: "2.3cqw" }, tr: { right: "2.3cqw", top: "2.3cqw" }, bl: { left: "2.3cqw", bottom: "2.3cqw" }, br: { right: "2.3cqw", bottom: "2.3cqw" } }[pos];
  return (
    <svg viewBox="0 0 40 40" aria-hidden style={{ position: "absolute", width: "4cqw", height: "4cqw", transform: `rotate(${rot}deg)`, ...lado }}>
      <path d="M2 30 V2 H30" fill="none" stroke={ORO} strokeWidth="2" />
      <path d="M8 22 V8 H22" fill="none" stroke={ORO} strokeWidth="1" />
      <path d="M2 2 L8 8" stroke={ORO} strokeWidth="1" />
      <rect x="11" y="11" width="5" height="5" fill={ORO} transform="rotate(45 13.5 13.5)" />
    </svg>
  );
}

/** Sello dorado con el número del módulo. */
function Sello({ n }: { n: number }) {
  const puntas = 32;
  const pts = Array.from({ length: puntas * 2 }, (_, i) => {
    const r = i % 2 ? 44 : 49;
    const a = (Math.PI * i) / puntas;
    return `${(50 + r * Math.sin(a)).toFixed(2)},${(50 - r * Math.cos(a)).toFixed(2)}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 100 118" style={{ width: "9.5cqw" }} role="img" aria-label={`Sello del módulo ${n}`}>
      <path d="M34 80 L24 116 L34 109 L41 117 L48 86 Z" fill="#a8862f" />
      <path d="M66 80 L76 116 L66 109 L59 117 L52 86 Z" fill="#a8862f" />
      <polygon points={pts} fill={ORO} />
      <circle cx="50" cy="50" r="40" fill={NAVY} />
      <circle cx="50" cy="50" r="37" fill="none" stroke={ORO} strokeWidth="0.6" />
      <circle cx="50" cy="50" r="27" fill="none" stroke={ORO} strokeWidth="0.4" />
      <defs><path id="arco-sello" d="M50 50 m-32 0 a32 32 0 1 1 64 0 a32 32 0 1 1 -64 0" /></defs>
      <text fill={ORO} style={{ fontFamily: "var(--font-dm-mono)", fontSize: "5.2px" }}>
        <textPath href="#arco-sello" startOffset="0" textLength="198" lengthAdjust="spacing">ARQUITECTURA FINANCIERA · FINSTREAK · </textPath>
      </text>
      <g transform="translate(37 30) scale(0.4)"><Barras color={ORO} /></g>
      <text x="50" y="66" textAnchor="middle" fill={ORO} style={{ fontFamily: "var(--font-playfair)", fontWeight: 900, fontSize: "11px", fontVariantNumeric: "lining-nums" }}>M{String(n).padStart(2, "0")}</text>
    </svg>
  );
}
