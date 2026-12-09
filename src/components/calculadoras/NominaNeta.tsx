"use client";
import { useState } from "react";
import { Campo, Marco, Resultado, eur } from "./comun";
import { ANIO_FISCAL, nominaNeta } from "./calculos";

export default function NominaNeta() {
  const [bruto, setBruto] = useState(24000);
  const [pagas, setPagas] = useState<12 | 14>(14);
  const r = nominaNeta(bruto || 0, pagas);
  return (
    <Marco
      titulo={`Nómina neta aproximada (año fiscal ${ANIO_FISCAL})`}
      aviso={`Cálculo aproximado con tramos medios del IRPF y cotización estándar del año ${ANIO_FISCAL}. No tiene en cuenta tu comunidad autónoma, situación familiar ni contrato. Tu nómina real puede diferir. Solo educativo, no es asesoramiento fiscal.`}
    >
      <Campo label="Sueldo bruto anual" value={bruto} onChange={setBruto} suffix="€" step={500} />
      <div className="flex gap-2">
        {([12, 14] as const).map((p) => (
          <button key={p} type="button" onClick={() => setPagas(p)}
            className={`flex-1 rounded-xl py-2 text-sm font-semibold border ${pagas === p ? "bg-[#00C853] text-white border-[#00C853]" : ""}`}
            style={pagas === p ? undefined : { borderColor: "var(--border-light)", color: "var(--text-secondary)" }}>
            {p} pagas
          </button>
        ))}
      </div>
      <Resultado label="Neto mensual aprox." value={eur(r.netoMensual)} grande />
      <Resultado label="Neto anual aprox." value={eur(r.netoAnual)} />
      <Resultado label="Seguridad Social (tú)" value={eur(r.ss)} />
      <Resultado label="IRPF aprox." value={`${eur(r.irpf)} (${(r.tipoMedio * 100).toFixed(1)}%)`} />
    </Marco>
  );
}
