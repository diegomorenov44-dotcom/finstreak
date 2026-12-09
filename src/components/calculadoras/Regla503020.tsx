"use client";
import { useState } from "react";
import { Campo, Marco, Resultado, eur } from "./comun";
import { reparto503020 } from "./calculos";

export default function Regla503020() {
  const [neto, setNeto] = useState(1200);
  const r = reparto503020(neto || 0);
  return (
    <Marco titulo="Regla 50-30-20" aviso="Es una guía para empezar, no una norma. Ajústala a tu situación. Solo educativo.">
      <Campo label="Ingresos netos al mes" value={neto} onChange={setNeto} suffix="€" step={50} />
      <Resultado label="50% Necesidades" value={eur(r.necesidades)} />
      <Resultado label="30% Deseos" value={eur(r.deseos)} />
      <Resultado label="20% Ahorro e inversión" value={eur(r.ahorro)} grande />
    </Marco>
  );
}
