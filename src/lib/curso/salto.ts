import type { Curso, LeccionPlana, Nivel } from "./types";

/** Examen de salto: 12 preguntas; se aprueba con 10. La corrección la hace saltar_a_modulo en Supabase. */
export const N_EXAMEN = 12;
export const APROBADO_EXAMEN = 10;

/** Pregunta sin solución: es lo único que llega al navegador. */
export type PreguntaExamen =
  | { l: string; i: number; tipo: "quiz" | "huecos"; texto: string; opciones: string[]; modulo: string }
  | { l: string; i: number; tipo: "vf"; texto: string; modulo: string }
  | { l: string; i: number; tipo: "numero"; texto: string; unidad?: string; modulo: string };

export interface DestinoSalto {
  moduloId: string;
  moduloN: number;
  titulo: string;
  nivel: Nivel;
  /** Primera lección del módulo: es el destino que entiende el servidor. */
  primeraLeccion: string;
  /** Lecciones que se convalidarían. */
  saltadas: number;
}

/** Módulos a los que se puede saltar: los que empiezan por delante de la lección actual. */
export function destinosSalto(curso: Curso, plana: LeccionPlana[], hechas: Set<string>): DestinoSalto[] {
  const actual = plana.findIndex((l) => !hechas.has(l.id));
  if (actual < 0) return [];
  const out: DestinoSalto[] = [];
  for (const m of curso.modulos) {
    const primera = m.lecciones[0];
    if (!primera) continue;
    const pos = plana.findIndex((l) => l.id === primera.id);
    if (pos <= actual) continue;
    const saltadas = plana.slice(0, pos).filter((l) => !hechas.has(l.id)).length;
    out.push({ moduloId: m.id, moduloN: m.n, titulo: m.titulo, nivel: m.nivel, primeraLeccion: primera.id, saltadas });
  }
  return out;
}

/** Primer módulo de cada nivel por delante del alumno (para el aviso de «¿ya sabes de finanzas?»). */
export function saltosPorNivel(destinos: DestinoSalto[]): DestinoSalto[] {
  const vistos = new Set<Nivel>();
  return destinos.filter((d) => (vistos.has(d.nivel) ? false : (vistos.add(d.nivel), true)));
}

function aleatorio<T>(xs: T[]): T {
  return xs[Math.floor(Math.random() * xs.length)];
}

/**
 * Sortea las preguntas (solo en el servidor): reparte entre los módulos que se saltan,
 * de lecciones aún no hechas. Devuelve null si no hay preguntas suficientes.
 */
export function prepararExamen(plana: LeccionPlana[], destino: string, hechas: Set<string>): PreguntaExamen[] | null {
  const pos = plana.findIndex((l) => l.id === destino);
  if (pos <= 0) return null;
  const porModulo = new Map<string, PreguntaExamen[]>();
  for (const l of plana.slice(0, pos)) {
    if (hechas.has(l.id)) continue;
    l.bloques.forEach((b, i) => {
      let p: PreguntaExamen | null = null;
      const modulo = `Módulo ${l.moduloN}`;
      if (b.tipo === "quiz") p = { l: l.id, i, tipo: "quiz", texto: b.pregunta, opciones: b.opciones, modulo };
      else if (b.tipo === "huecos") p = { l: l.id, i, tipo: "huecos", texto: b.frase, opciones: b.opciones, modulo };
      else if (b.tipo === "vf") p = { l: l.id, i, tipo: "vf", texto: b.afirmacion, modulo };
      else if (b.tipo === "numero") p = { l: l.id, i, tipo: "numero", texto: b.pregunta, unidad: b.unidad, modulo };
      if (!p) return;
      const lista = porModulo.get(l.moduloId) ?? [];
      lista.push(p);
      porModulo.set(l.moduloId, lista);
    });
  }
  const grupos = [...porModulo.values()];
  if (grupos.reduce((s, g) => s + g.length, 0) < N_EXAMEN) return null;

  // Reparto por turnos entre módulos; dentro de cada uno, al azar y sin repetir lección si se puede.
  const elegidas: PreguntaExamen[] = [];
  const usadas = new Set<string>();
  const leccionesUsadas = new Set<string>();
  let vuelta = 0;
  const orden = [...grupos].sort(() => Math.random() - 0.5);
  while (elegidas.length < N_EXAMEN && vuelta < 200) {
    for (const g of orden) {
      if (elegidas.length >= N_EXAMEN) break;
      const libres = g.filter((p) => !usadas.has(`${p.l}#${p.i}`));
      if (libres.length === 0) continue;
      const nuevas = libres.filter((p) => !leccionesUsadas.has(p.l));
      const p = aleatorio(nuevas.length ? nuevas : libres);
      usadas.add(`${p.l}#${p.i}`);
      leccionesUsadas.add(p.l);
      elegidas.push(p);
    }
    vuelta++;
  }
  return elegidas.length === N_EXAMEN ? elegidas.sort(() => Math.random() - 0.5) : null;
}
