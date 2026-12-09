"use client";
import { useState } from "react";
import { Campo, Marco, Resultado, eur } from "./comun";
import { cuotaHipoteca } from "./calculos";

export default function CuotaHipoteca() {
  const [capital, setCapital] = useState(150000);
  const [interes, setInteres] = useState(3);
  const [anios, setAnios] = useState(25);
  const r = cuotaHipoteca(capital || 0, interes || 0, anios || 0);
  return (
    <Marco titulo="Cuota de hipoteca (sistema francés)" aviso="Tipo fijo y cuota constante. No incluye comisiones, seguros ni gastos de compra. Solo educativo, no es una oferta ni asesoramiento.">
      <div className="grid grid-cols-3 gap-3">
        <Campo label="Capital" value={capital} onChange={setCapital} suffix="€" step={1000} />
        <Campo label="Interés anual" value={interes} onChange={setInteres} suffix="%" step={0.1} />
        <Campo label="Años" value={anios} onChange={setAnios} />
      </div>
      <Resultado label="Cuota mensual" value={eur(r.cuota)} grande />
      <Resultado label="Total pagado" value={eur(r.total)} />
      <Resultado label="Intereses totales" value={eur(r.intereses)} />
    </Marco>
  );
}
