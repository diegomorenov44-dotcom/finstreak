// Invitaciones entre amigos: enlace /invitacion/<usuario>. La invitación se recuerda en este
// navegador (localStorage) hasta que el invitado entra en la app y decide si añade a quien le invitó.

export const CLAVE_INVITACION = "finstreak:invita";

/** Normaliza un nombre de usuario recibido por URL (mismo criterio que el registro: minúsculas y sin espacios). */
export function limpiarUsuario(bruto: string | null | undefined): string | null {
  if (!bruto) return null;
  let u = bruto;
  try { u = decodeURIComponent(bruto); } catch { /* se queda como venía */ }
  u = u.trim().replace(/^@/, "").toLowerCase().replace(/\s/g, "");
  if (!u || u.length > 40 || /[/?#<>"'`\\]/.test(u)) return null;
  return u;
}

export function enlaceInvitacion(origen: string, usuario: string): string {
  return `${origen}/invitacion/${encodeURIComponent(usuario)}`;
}

export function textoInvitacion(enlace: string): string {
  return `Estoy aprendiendo finanzas con FinStreak: lecciones cortas, retos y rachas. Apúntate y nos picamos en el ranking 🔥 ${enlace}`;
}

export function guardarInvitacion(usuario: string) {
  try { localStorage.setItem(CLAVE_INVITACION, usuario); } catch { /* navegación privada */ }
}

export function leerInvitacion(): string | null {
  try { return limpiarUsuario(localStorage.getItem(CLAVE_INVITACION)); } catch { return null; }
}

export function borrarInvitacion() {
  try { localStorage.removeItem(CLAVE_INVITACION); } catch { /* nada */ }
}
