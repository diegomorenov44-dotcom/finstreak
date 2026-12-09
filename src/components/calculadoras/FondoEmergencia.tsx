"use client";
import { useState } from "react";
import { Campo, Marco, Resultado, eur } from "./comun";
import { fondoEmergencia } from "./calculos";

export default function FondoEmergencia() {
  const [gasto, setGasto] = useState(900);
  const [meses, setMeses] = useState(6);
  const [ahorrado, setAhorrado] = useState(0);
  const [ahorroMes, setAhorroMes] = useState(100);
  const r = fondoEmergencia(gasto || 0, meses || 0, ahorrado || 0, ahorroMes || 0);
  return (
    <Marco titulo="Fondo de emergencia" aviso="Referencia habitual: de 3 a 6 meses de gastos básicos. Con ingresos irregulares, más. Solo educativo.">
      <div className="grid grid-cols-2 gap-3">
        <Campo label="Gasto mensual básico" value={gasto} onChange={setGasto} suffix="€" step={50} />
        <Campo label="Meses de colchón" value={meses} onChange={setMeses} />
        <Campo label="Ya ahorrado" value={ahorrado} onChange={setAhorrado} suffix="€" step={50} />
        <Campo label="Ahorro al mes" value={ahorroMes} onChange={setAhorroMes} suffix="€" step={10} />
      </div>
      <Resultado label="Objetivo" value={eur(r.objetivo)} grande />
      <Resultado label="Te falta" value={eur(r.falta)} />
      <Resultado label="Meses para llegar" value={r.mesesParaLlegar === Infinity ? "Necesitas ahorrar algo cada mes" : String(r.mesesParaLlegar)} />
    </Marco>
  );
}
