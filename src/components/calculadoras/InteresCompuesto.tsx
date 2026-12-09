"use client";
import { useState } from "react";
import { Campo, Marco, Resultado, eur } from "./comun";
import { interesCompuesto } from "./calculos";

export default function InteresCompuesto() {
  const [inicial, setInicial] = useState(1000);
  const [mensual, setMensual] = useState(100);
  const [tasa, setTasa] = useState(5);
  const [anios, setAnios] = useState(20);
  const r = interesCompuesto(inicial || 0, mensual || 0, tasa || 0, anios || 0);
  return (
    <Marco titulo="Calculadora de interés compuesto" aviso="Simulación con rentabilidad constante. La rentabilidad real varía y no está garantizada. Solo educativo.">
      <div className="grid grid-cols-2 gap-3">
        <Campo label="Inversión inicial" value={inicial} onChange={setInicial} suffix="€" />
        <Campo label="Aportación mensual" value={mensual} onChange={setMensual} suffix="€" />
        <Campo label="Rentabilidad anual" value={tasa} onChange={setTasa} suffix="%" step={0.5} />
        <Campo label="Años" value={anios} onChange={setAnios} />
      </div>
      <Resultado label="Capital final" value={eur(r.final)} grande />
      <Resultado label="Lo que has aportado" value={eur(r.aportado)} />
      <Resultado label="Intereses ganados" value={eur(r.intereses)} />
    </Marco>
  );
}
