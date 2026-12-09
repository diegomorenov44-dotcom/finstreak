import { Info } from "lucide-react";

export default function AvisoEducativo({ compacto }: { compacto?: boolean }) {
  return (
    <div className={`flex gap-2 rounded-xl border ${compacto ? "p-2.5 text-[11px]" : "p-3 text-xs"}`}
      style={{ backgroundColor: "var(--subtle-bg)", borderColor: "var(--border-light)", color: "var(--text-muted)" }}>
      <Info className="w-4 h-4 shrink-0 mt-0.5" />
      <p>
        <strong>Educación, no asesoramiento.</strong> Este contenido es formativo y no es una recomendación
        personalizada de inversión, fiscal ni legal. Invertir conlleva riesgo de pérdida. Decide con criterio propio
        y, si hace falta, con un profesional autorizado.
      </p>
    </div>
  );
}
