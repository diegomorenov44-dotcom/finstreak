// Solo servidor (usa node:crypto y DIPLOMA_SECRET): importar únicamente desde páginas de servidor.
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Curso, Modulo } from "./types";

/** Firmante de todos los diplomas. Si Diego manda su firma escaneada, poner la ruta en FIRMA_IMG (PNG transparente en public/). */
export const FIRMANTE = { nombre: "Diego Moreno", cargo: "CEO de Arquitectura Financiera" };
export const FIRMA_IMG: string | null = null;

export interface FilaProgreso {
  lesson_id: string;
  completed_at: string | null;
  convalidada?: boolean | null;
}

export interface DatosDiploma {
  nombre: string;
  moduloId: string;
  moduloN: number;
  moduloTitulo: string;
  cursoTitulo: string;
  nivel: Modulo["nivel"];
  horas: number;
  lecciones: number;
  competencias: string[];
  /** AAAA-MM-DD de la última lección del módulo. */
  fecha: string;
  codigo: string | null;
  urlVerificacion: string | null;
}

/**
 * Un módulo da diploma si todas sus lecciones están hechas de verdad.
 * Las convalidadas con el examen de «saltar nivel» no cuentan: el diploma acredita el módulo cursado.
 */
export function fechaModuloCompleto(m: Modulo, filas: FilaProgreso[]): string | null {
  const porId = new Map(filas.map((f) => [f.lesson_id, f]));
  let ultima = "";
  for (const l of m.lecciones) {
    const f = porId.get(l.id);
    if (!f || f.convalidada) return null;
    const d = (f.completed_at ?? "").slice(0, 10);
    if (d > ultima) ultima = d;
  }
  return m.lecciones.length ? ultima || new Date().toISOString().slice(0, 10) : null;
}

/** Objetivos del módulo cortos para el diploma: sin paréntesis y que quepan en una línea. */
export function competencias(m: Modulo, max = 4): string[] {
  return m.objetivos
    .map((o) => o.replace(/\s*\([^)]*\)/g, "").replace(/\s+/g, " ").trim())
    .filter((o) => o.length <= 95)
    .slice(0, max);
}

// ---- Código de verificación (sin base de datos: los datos van firmados en el propio enlace) ----

const secreto = () => process.env.DIPLOMA_SECRET ?? "";

interface Carga { n: string; m: string; f: string }

function firmar(texto: string): string {
  return createHmac("sha256", secreto()).update(texto).digest("base64url").slice(0, 16);
}

export function codigoLegible(moduloN: number, firma: string): string {
  const f = firma.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  return `AF-M${String(moduloN).padStart(2, "0")}-${f.slice(0, 4)}-${f.slice(4, 8)}`;
}

/** Devuelve el código y la URL pública de verificación, o null si no hay DIPLOMA_SECRET configurado. */
export function enlaceVerificacion(nombre: string, moduloId: string, moduloN: number, fecha: string, origen: string) {
  if (!secreto()) return null;
  const d = Buffer.from(JSON.stringify({ n: nombre, m: moduloId, f: fecha } satisfies Carga)).toString("base64url");
  const s = firmar(d);
  return { codigo: codigoLegible(moduloN, s), url: `${origen}/verificar?d=${d}&s=${s}` };
}

export function comprobar(d: string, s: string): Carga | null {
  if (!secreto() || !d || !s) return null;
  const esperada = Buffer.from(firmar(d));
  const recibida = Buffer.from(s);
  if (esperada.length !== recibida.length || !timingSafeEqual(esperada, recibida)) return null;
  try {
    const c = JSON.parse(Buffer.from(d, "base64url").toString("utf8")) as Carga;
    return typeof c.n === "string" && typeof c.m === "string" && typeof c.f === "string" ? c : null;
  } catch {
    return null;
  }
}

export function datosDiploma(curso: Curso, m: Modulo, nombre: string, fecha: string, origen: string): DatosDiploma {
  const v = enlaceVerificacion(nombre, m.id, m.n, fecha, origen);
  return {
    nombre,
    moduloId: m.id,
    moduloN: m.n,
    moduloTitulo: m.titulo,
    cursoTitulo: curso.indice.titulo,
    nivel: m.nivel,
    horas: m.horas,
    lecciones: m.lecciones.length,
    competencias: competencias(m),
    fecha,
    codigo: v?.codigo ?? null,
    urlVerificacion: v?.url ?? null,
  };
}

export function fechaLarga(iso: string): string {
  const [a, mes, d] = iso.split("-").map(Number);
  return new Date(a, mes - 1, d).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
}
