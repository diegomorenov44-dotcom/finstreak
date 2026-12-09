// Funciones puras de las calculadoras (fáciles de probar).

/** Capital final con aportación mensual; interés compuesto mensual. */
export function interesCompuesto(inicial: number, mensual: number, tasaAnualPct: number, anios: number) {
  const r = tasaAnualPct / 100 / 12;
  const n = Math.round(anios * 12);
  let saldo = inicial;
  for (let i = 0; i < n; i++) saldo = saldo * (1 + r) + mensual;
  const aportado = inicial + mensual * n;
  return { final: saldo, aportado, intereses: saldo - aportado };
}

// Año fiscal de referencia de la nómina. Revisar cada enero.
export const ANIO_FISCAL = 2026;
const SS_TRABAJADOR = 0.0648; // contingencias comunes 4,70 + desempleo 1,55 + formación 0,10 + MEI aprox. 0,13 (aprox.)
const BASE_MAX_ANUAL = 61_000; // tope aproximado de cotización
const MINIMO_PERSONAL = 5_550;
// Tramos IRPF estatal+autonómico medios aproximados (escala general orientativa).
const TRAMOS = [
  [12_450, 0.19], [20_200, 0.24], [35_200, 0.30], [60_000, 0.37], [300_000, 0.45], [Infinity, 0.47],
] as const;

export function irpfAprox(baseAnual: number) {
  let resto = Math.max(0, baseAnual);
  let previo = 0, cuota = 0;
  for (const [limite, tipo] of TRAMOS) {
    const tramo = Math.min(resto, limite - previo);
    if (tramo <= 0) break;
    cuota += tramo * tipo;
    resto -= tramo;
    previo = limite;
  }
  return cuota;
}

export function nominaNeta(brutoAnual: number, pagas: 12 | 14) {
  const ss = Math.min(brutoAnual, BASE_MAX_ANUAL) * SS_TRABAJADOR;
  const gastosDeducibles = 2_000;
  const base = Math.max(0, brutoAnual - ss - gastosDeducibles);
  const cuotaMinimo = irpfAprox(MINIMO_PERSONAL) ;
  const irpf = Math.max(0, irpfAprox(base) - cuotaMinimo);
  const netoAnual = brutoAnual - ss - irpf;
  return { ss, irpf, netoAnual, netoMensual: netoAnual / pagas, tipoMedio: brutoAnual > 0 ? irpf / brutoAnual : 0 };
}

/** Sistema francés: cuota constante. */
export function cuotaHipoteca(capital: number, interesAnualPct: number, anios: number) {
  const n = Math.round(anios * 12);
  const i = interesAnualPct / 100 / 12;
  if (n <= 0 || capital <= 0) return { cuota: 0, total: 0, intereses: 0 };
  const cuota = i === 0 ? capital / n : (capital * i) / (1 - Math.pow(1 + i, -n));
  const total = cuota * n;
  return { cuota, total, intereses: total - capital };
}

export function fondoEmergencia(gastoMensual: number, meses: number, ahorrado: number, ahorroMensual: number) {
  const objetivo = gastoMensual * meses;
  const falta = Math.max(0, objetivo - ahorrado);
  const mesesParaLlegar = falta === 0 ? 0 : ahorroMensual > 0 ? Math.ceil(falta / ahorroMensual) : Infinity;
  return { objetivo, falta, mesesParaLlegar };
}

export function reparto503020(neto: number) {
  return { necesidades: neto * 0.5, deseos: neto * 0.3, ahorro: neto * 0.2 };
}
