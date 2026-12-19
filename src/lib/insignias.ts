/**
 * Insignias de FinStreak. Lógica pura (sin Supabase) para poder probarla.
 * - De nivel financiero (metales): se ganan al terminar TODOS los módulos de un nivel del curso,
 *   con el mismo criterio que los diplomas (lecciones hechas, no convalidadas con el examen de salto).
 * - De constancia: mejor racha y lecciones hechas. Una vez ganadas no se pierden.
 */

export type Metal = "bronce" | "plata" | "oro" | "diamante";

export interface InsigniaNivel {
  id: Metal;
  metal: string;
  nombre: string;
  descripcion: string;
  /** Módulos necesarios. `null` = todos los módulos del curso. */
  modulos: string[] | null;
}

/** Escalera de nivel (decisión de Diego, 2026-12-19). Ids de módulo de content/curso/indice.json. */
export const NIVELES: InsigniaNivel[] = [
  { id: "bronce", metal: "Bronce", nombre: "Base sólida", descripcion: "Dinero y cabeza, presupuesto, cuentas, fondo de emergencia y fraudes.", modulos: ["m01", "m02", "m03", "m04", "m05"] },
  { id: "plata", metal: "Plata", nombre: "Independiente", descripcion: "Nómina, la renta, deuda, alquilar e inflación.", modulos: ["m06", "m07", "m08", "m09", "m10"] },
  { id: "oro", metal: "Oro", nombre: "Inversor", descripcion: "Invertir paso a paso, ETF, riesgo, renta fija y fiscalidad.", modulos: ["m11", "m15", "m16", "m17", "m18"] },
  { id: "diamante", metal: "Diamante", nombre: "Arquitecto financiero", descripcion: "Todo el curso, con hipoteca, pensiones y tu plan financiero.", modulos: null },
];

export type TipoConstancia = "racha" | "lecciones";

export interface InsigniaConstancia {
  id: string;
  tipo: TipoConstancia;
  meta: number;
  nombre: string;
}

export const CONSTANCIA: InsigniaConstancia[] = [
  { id: "racha-7", tipo: "racha", meta: 7, nombre: "Una semana seguida" },
  { id: "racha-30", tipo: "racha", meta: 30, nombre: "Un mes seguido" },
  { id: "racha-100", tipo: "racha", meta: 100, nombre: "100 días seguidos" },
  { id: "lecciones-50", tipo: "lecciones", meta: 50, nombre: "50 lecciones" },
  { id: "lecciones-100", tipo: "lecciones", meta: 100, nombre: "100 lecciones" },
  { id: "lecciones-250", tipo: "lecciones", meta: 250, nombre: "250 lecciones" },
];

export interface Progreso {
  hecho: number;
  total: number;
  ganada: boolean;
}

export interface EstadoInsignias {
  niveles: (InsigniaNivel & Progreso)[];
  constancia: (InsigniaConstancia & Progreso)[];
  /** La siguiente insignia de nivel por ganar (la primera no ganada), o null si las tiene todas. */
  siguiente: (InsigniaNivel & Progreso) | null;
  /** La más alta ganada, o null. */
  actual: (InsigniaNivel & Progreso) | null;
}

export interface DatosInsignias {
  /** Ids de los módulos completos (criterio del diploma). */
  modulosCompletos: Iterable<string>;
  /** Ids de todos los módulos del curso (para el diamante). */
  todosLosModulos: string[];
  /** Lecciones hechas (sin convalidadas). */
  lecciones: number;
  /** Mejor racha de días seguidos. */
  mejorRacha: number;
}

export function calcularInsignias(d: DatosInsignias): EstadoInsignias {
  const completos = new Set(d.modulosCompletos);
  const niveles = NIVELES.map((n) => {
    const req = n.modulos ?? d.todosLosModulos;
    const hecho = req.filter((id) => completos.has(id)).length;
    return { ...n, hecho, total: req.length, ganada: req.length > 0 && hecho === req.length };
  });
  const constancia = CONSTANCIA.map((c) => {
    const valor = c.tipo === "racha" ? d.mejorRacha : d.lecciones;
    return { ...c, hecho: Math.min(valor, c.meta), total: c.meta, ganada: valor >= c.meta };
  });
  const ganadas = niveles.filter((n) => n.ganada);
  return {
    niveles,
    constancia,
    siguiente: niveles.find((n) => !n.ganada) ?? null,
    actual: ganadas.length ? ganadas[ganadas.length - 1] : null,
  };
}

/** Mejor racha: el tramo más largo de días seguidos (fechas AAAA-MM-DD, en cualquier orden y con repetidos). */
export function mejorRacha(dias: Iterable<string>, rachaActual = 0): number {
  const unicos = [...new Set([...dias].filter((x) => /^\d{4}-\d{2}-\d{2}$/.test(x)))].sort();
  let mejor = 0;
  let tramo = 0;
  let anterior = 0;
  for (const dia of unicos) {
    const t = Date.UTC(+dia.slice(0, 4), +dia.slice(5, 7) - 1, +dia.slice(8, 10)) / 86_400_000;
    tramo = tramo > 0 && t - anterior === 1 ? tramo + 1 : 1;
    anterior = t;
    if (tramo > mejor) mejor = tramo;
  }
  // La racha guardada puede ser mayor (el protector de racha salva un día sin actividad).
  return Math.max(mejor, rachaActual);
}
