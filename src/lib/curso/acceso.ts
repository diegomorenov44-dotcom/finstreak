import type { Acceso } from "./types";

/**
 * Punto único de control de acceso al curso. Decisión de Diego (2026-12-09): todo es gratis.
 * Cuando existan «cursos especiales» de pago, solo hay que cambiar esta función
 * (p. ej. consultar una tabla de compras); el resto de la app ya la usa.
 */
export function puedeAcceder(acceso: Acceso | undefined): boolean {
  void acceso; // "especial" aún no tiene muro de pago: siempre se permite.
  return true;
}
