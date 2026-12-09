import type { Bloque, Ejercicio, Leccion } from "./types";

const TIPOS = new Set(["quiz", "vf", "huecos", "ordenar", "parejas", "numero"]);

export function esEjercicio(b: Bloque): b is Ejercicio {
  return TIPOS.has(b.tipo);
}

/** Duración estimada: 180 palabras por minuto de texto + 0,5 min por ejercicio (1 min numero y ordenar). */
export function minutosReales(leccion: Pick<Leccion, "bloques">): number {
  let palabras = 0;
  let extra = 0;
  for (const b of leccion.bloques) {
    if (b.tipo === "texto") palabras += b.md.split(/\s+/).filter(Boolean).length;
    else if (esEjercicio(b)) extra += b.tipo === "numero" || b.tipo === "ordenar" ? 1 : 0.5;
  }
  return Math.max(1, Math.round(palabras / 180 + extra));
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function prng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Baraja de forma determinista (misma semilla, mismo resultado) para que servidor y cliente
 * pinten lo mismo y no haya errores de hidratación. Evita devolver el orden original.
 */
export function barajar<T>(items: T[], semilla: string): T[] {
  if (items.length < 2) return [...items];
  const rnd = prng(hash(semilla));
  const out = [...items];
  for (let n = 0; n < 5; n++) {
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    if (out.some((v, i) => v !== items[i])) break;
  }
  return out;
}

/** Sorteo aleatorio (solo para usar en servidor o en eventos, nunca durante el render de un componente cliente). */
export function sortear<T>(items: T[], n: number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out.slice(0, n);
}

/** Interpreta un número en formato español: coma decimal y punto de miles. Devuelve NaN si no es válido. */
export function parseNumeroEs(entrada: string): number {
  let s = entrada.replace(/[\s\u00a0]/g, "").replace(/[^0-9.,\-+]/g, "");
  if (!/\d/.test(s)) return NaN;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^[-+]?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  return /^[-+]?\d*\.?\d+$/.test(s) ? Number(s) : NaN;
}

export function formatoNumeroEs(n: number, unidad?: string): string {
  const t = n.toLocaleString("es-ES", { maximumFractionDigits: 4, useGrouping: Math.abs(n) >= 10000 });
  return unidad ? `${t} ${unidad}` : t;
}

export function numeroCorrecto(b: Extract<Ejercicio, { tipo: "numero" }>, entrada: string): boolean {
  const x = parseNumeroEs(entrada);
  return Number.isFinite(x) && Math.abs(x - b.respuesta) <= (b.tolerancia ?? 0) + 1e-9;
}
