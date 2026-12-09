"use client";
import InteresCompuesto from "./InteresCompuesto";
import NominaNeta from "./NominaNeta";
import CuotaHipoteca from "./CuotaHipoteca";
import FondoEmergencia from "./FondoEmergencia";
import Regla503020 from "./Regla503020";

export default function Calculadora({ id }: { id: string }) {
  switch (id) {
    case "interes-compuesto": return <InteresCompuesto />;
    case "nomina-neta": return <NominaNeta />;
    case "cuota-hipoteca": return <CuotaHipoteca />;
    case "fondo-emergencia": return <FondoEmergencia />;
    case "50-30-20": return <Regla503020 />;
    default: return null;
  }
}
