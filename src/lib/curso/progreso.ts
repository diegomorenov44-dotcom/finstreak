import type { LeccionPlana } from "./types";

export type EstadoLeccion = "completada" | "actual" | "bloqueada";

/** Bloqueo progresivo: cada lección exige haber completado todas las anteriores. */
export function estados(plana: LeccionPlana[], hechas: Set<string>): Map<string, EstadoLeccion> {
  const out = new Map<string, EstadoLeccion>();
  let actualAsignada = false;
  for (const l of plana) {
    if (hechas.has(l.id)) out.set(l.id, "completada");
    else if (!actualAsignada) {
      out.set(l.id, "actual");
      actualAsignada = true;
    } else out.set(l.id, "bloqueada");
  }
  return out;
}

/** Misma regla de racha que los retos diarios (fecha local, no UTC). */
export function hoyLocal(d = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function nuevaRacha(
  racha: number,
  ultima: string | null,
  hoy = new Date(),
): number {
  const ayer = new Date(hoy);
  ayer.setDate(ayer.getDate() - 1);
  if (ultima === hoyLocal(hoy)) return racha;
  if (ultima === hoyLocal(ayer)) return racha + 1;
  return 1;
}
