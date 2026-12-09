import type { CalculadoraId } from "@/lib/curso/types";

export const CALCULADORAS: { id: CalculadoraId; nombre: string }[] = [
  { id: "interes-compuesto", nombre: "Interés compuesto" },
  { id: "nomina-neta", nombre: "Nómina neta" },
  { id: "cuota-hipoteca", nombre: "Cuota de hipoteca" },
  { id: "fondo-emergencia", nombre: "Fondo de emergencia" },
  { id: "50-30-20", nombre: "Regla 50-30-20" },
];

