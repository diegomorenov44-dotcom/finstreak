import { BookOpen, Flame, Lock } from "lucide-react";
import type { EstadoInsignias, Metal } from "@/lib/insignias";

/** Colores de cada metal: [claro, medio, oscuro]. El oro es el dorado de la marca. */
const METAL: Record<Metal, [string, string, string]> = {
  bronce: ["#f1c7a0", "#c07a45", "#7a4422"],
  plata: ["#f4f6f9", "#b9c1cc", "#6c7686"],
  oro: ["#f6e3a1", "#c9a84c", "#7a5f12"],
  diamante: ["#e6fbff", "#8fd9ef", "#2f7f9c"],
};
const SIMBOLO: Record<Metal, string> = { bronce: "I", plata: "II", oro: "III", diamante: "◆" };

export function Medalla({ metal, ganada, grande = false }: { metal: Metal; ganada: boolean; grande?: boolean }) {
  const [claro, medio, oscuro] = METAL[metal];
  const t = grande ? 76 : 60;
  const id = `m-${metal}-${grande ? "g" : "p"}`;
  return (
    <svg width={t} height={t} viewBox="0 0 64 64" aria-hidden className={`shrink-0 ${ganada ? "drop-shadow-md" : "opacity-50 saturate-[.35]"}`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={claro} />
          <stop offset=".55" stopColor={medio} />
          <stop offset="1" stopColor={oscuro} />
        </linearGradient>
      </defs>
      {/* Cintas */}
      <path d="M20 40 L14 62 L24 56 L28 63 L32 44 Z" fill={oscuro} opacity=".85" />
      <path d="M44 40 L50 62 L40 56 L36 63 L32 44 Z" fill={oscuro} opacity=".85" />
      {/* Medalla */}
      <circle cx="32" cy="27" r="23" fill={`url(#${id})`} stroke={oscuro} strokeWidth="2" />
      <circle cx="32" cy="27" r="17" fill="none" stroke={claro} strokeOpacity=".7" strokeWidth="1.5" />
      <text x="32" y="33" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700" fontSize={metal === "diamante" ? 18 : 16} fill={oscuro}>
        {SIMBOLO[metal]}
      </text>
    </svg>
  );
}

function Barra({ hecho, total }: { hecho: number; total: number }) {
  const pct = total ? Math.round((hecho / total) * 100) : 0;
  return (
    <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: "var(--subtle-bg)" }} aria-hidden>
      <div className="h-full rounded-full bg-accent-solid" style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Vitrina de insignias del perfil: la siguiente por ganar, la escalera de nivel y las de constancia. */
export default function Vitrina({ estado }: { estado: EstadoInsignias }) {
  const { niveles, constancia, siguiente, actual } = estado;
  const ganadasConstancia = constancia.filter((c) => c.ganada).length;

  return (
    <section className="rounded-2xl p-5 border shadow-sm mb-8" style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }} aria-labelledby="vitrina-titulo">
      <div className="flex items-baseline justify-between gap-3 mb-1">
        <h2 id="vitrina-titulo" className="font-display font-bold text-lg" style={{ color: "var(--text-main)" }}>Tus insignias</h2>
        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
          {niveles.filter((n) => n.ganada).length + ganadasConstancia} de {niveles.length + constancia.length}
        </span>
      </div>
      <p className="text-xs mb-4" style={{ color: "var(--text-muted)" }}>
        {actual ? <>Tu nivel: <strong className="text-accent">{actual.metal} · {actual.nombre}</strong>. </> : "Las de nivel se ganan al terminar todos los módulos de cada nivel del curso. "}
        {siguiente ? `Siguiente: ${siguiente.metal}, ${siguiente.hecho} de ${siguiente.total} módulos.` : "¡Tienes todas las de nivel!"}
      </p>

      {/* Escalera de nivel */}
      <ol className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {niveles.map((n) => (
          <li
            key={n.id}
            className={`rounded-2xl border p-3 flex flex-col items-center text-center gap-1.5 ${n.ganada ? "" : "opacity-80"}`}
            style={{ borderColor: n.ganada ? "var(--border-mid)" : "var(--border-light)", backgroundColor: n.ganada ? "var(--subtle-bg)" : "transparent" }}
            aria-label={`${n.metal}, ${n.nombre}: ${n.ganada ? "conseguida" : `${n.hecho} de ${n.total} módulos`}`}
          >
            <div className="relative">
              <Medalla metal={n.id} ganada={n.ganada} grande={n.id === siguiente?.id} />
              {!n.ganada && (
                <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full border" style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-mid)" }}>
                  <Lock className="h-3 w-3" style={{ color: "var(--text-muted)" }} />
                </span>
              )}
            </div>
            <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>{n.metal}</p>
            <p className="font-display font-bold text-sm leading-tight" style={{ color: "var(--text-main)" }}>{n.nombre}</p>
            <p className="text-[11px] leading-snug" style={{ color: "var(--text-faint)" }}>{n.descripcion}</p>
            {n.ganada ? (
              <p className="text-[11px] font-semibold text-accent">Conseguida</p>
            ) : (
              <div className="w-full mt-auto pt-1">
                <Barra hecho={n.hecho} total={n.total} />
                <p className="text-[11px] mt-1" style={{ color: "var(--text-muted)" }}>{n.hecho} de {n.total} módulos</p>
              </div>
            )}
          </li>
        ))}
      </ol>

      {/* Constancia */}
      <h3 className="font-display font-bold text-sm mt-5 mb-2" style={{ color: "var(--text-main)" }}>Constancia</h3>
      <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {constancia.map((c) => {
          const Icono = c.tipo === "racha" ? Flame : BookOpen;
          return (
            <li
              key={c.id}
              className="flex items-center gap-2 rounded-xl border px-3 py-2"
              style={{ borderColor: "var(--border-light)", backgroundColor: c.ganada ? "var(--subtle-bg)" : "transparent" }}
              aria-label={`${c.nombre}: ${c.ganada ? "conseguida" : `${c.hecho} de ${c.total}`}`}
            >
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${c.ganada ? "bg-accent-solid text-white" : ""}`} style={c.ganada ? undefined : { backgroundColor: "var(--subtle-bg)", color: "var(--text-faint)" }}>
                {c.ganada ? <Icono className="h-4 w-4" /> : <Lock className="h-3.5 w-3.5" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold leading-tight" style={{ color: c.ganada ? "var(--text-main)" : "var(--text-muted)" }}>{c.nombre}</p>
                {!c.ganada && (
                  <div className="mt-1">
                    <Barra hecho={c.hecho} total={c.total} />
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
