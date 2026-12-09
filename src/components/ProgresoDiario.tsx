import Link from "next/link";
import { Target, RotateCcw, Check } from "lucide-react";
import type { EstadoAprendizaje } from "@/lib/curso/aprendizaje";

/** Meta diaria y repaso de hoy. Sin ranking ni mensajes de culpa: si no se cumple, simplemente se sigue mañana. */
export default function ProgresoDiario({ estado }: { estado: EstadoAprendizaje }) {
  const hechas = Math.min(estado.leccionesHoy, estado.meta);
  const cumplida = estado.leccionesHoy >= estado.meta;
  return (
    <div className="rounded-2xl p-5 shadow-sm border mb-6" style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
      <div className="flex items-center justify-between mb-2">
        <p className="flex items-center gap-2 font-semibold text-sm" style={{ color: "var(--text-main)" }}>
          {cumplida ? <Check className="w-4 h-4 text-accent" /> : <Target className="w-4 h-4 text-accent" />}
          Meta de hoy
        </p>
        <p className="text-sm font-semibold" style={{ color: cumplida ? "var(--accent-text)" : "var(--text-secondary)" }}>
          {hechas}/{estado.meta} {estado.meta === 1 ? "lección" : "lecciones"}
        </p>
      </div>
      <div className="h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: "var(--subtle-bg)" }} role="progressbar"
        aria-valuenow={hechas} aria-valuemin={0} aria-valuemax={estado.meta}>
        <div className="h-full bg-accent-solid transition-all" style={{ width: `${(hechas / estado.meta) * 100}%` }} />
      </div>
      {estado.repasoHoy > 0 && (
        <Link href="/repaso" className="flex items-center gap-2 text-sm mt-3 font-medium" style={{ color: "var(--text-main)" }}>
          <RotateCcw className="w-4 h-4 text-accent" />
          Hoy te tocan {estado.repasoHoy} {estado.repasoHoy === 1 ? "ejercicio" : "ejercicios"} de repaso
          <span className="text-accent ml-auto">→</span>
        </Link>
      )}
    </div>
  );
}
