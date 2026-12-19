/**
 * Instalar la app en iPhone o iPad. iOS no tiene botón de instalar: hay que hacerlo a mano
 * (Compartir → «Añadir a pantalla de inicio»). Aquí solo está la lógica pura, sin DOM, para poder probarla.
 */

/** En qué navegador de iOS está la persona. `null` si no es un iPhone o iPad. */
export type NavegadorIos = "safari" | "chrome" | "edge" | "firefox" | "interno" | "otro";

/** Días que se espera para volver a enseñar el aviso tras pulsar «Ahora no». */
export const DIAS_PAUSA = 14;

export function navegadorIos(ua: string, maxTouchPoints = 0): NavegadorIos | null {
  const ios = /iPhone|iPad|iPod/.test(ua) || (ua.includes("Macintosh") && maxTouchPoints > 1);
  if (!ios) return null;
  // Navegadores dentro de otras apps (Instagram, Facebook, TikTok, WhatsApp…): desde ahí no se puede instalar.
  if (/Instagram|FBAN|FBAV|FB_IAB|musical_ly|TikTok|BytedanceWebview|WhatsApp|Line\//i.test(ua)) return "interno";
  if (/CriOS/.test(ua)) return "chrome";
  if (/EdgiOS/.test(ua)) return "edge";
  if (/FxiOS/.test(ua)) return "firefox";
  // Safari de verdad lleva «Safari/» y «Version/». Una vista web dentro de otra app no lleva «Safari/».
  if (/Safari\//.test(ua) && /Version\//.test(ua)) return "safari";
  return "otro";
}

/** Safari, Chrome y Edge de iOS (16.4 o posterior) pueden añadir la web a la pantalla de inicio. */
export function puedeInstalar(n: NavegadorIos | null): boolean {
  return n === "safari" || n === "chrome" || n === "edge";
}

/** ¿Toca volver a enseñar el aviso? `descartadoEn` es la marca de tiempo (ms) de «Ahora no», o null. */
export function tocaMostrar(descartadoEn: number | null, ahora: number, dias = DIAS_PAUSA): boolean {
  if (descartadoEn == null || !Number.isFinite(descartadoEn)) return true;
  return ahora - descartadoEn >= dias * 86_400_000;
}

/** Dónde está el botón Compartir en cada navegador. */
export function dondeCompartir(n: NavegadorIos): string {
  if (n === "chrome" || n === "edge") return "arriba a la derecha, en la barra de la dirección";
  return "abajo, en la barra de Safari. Si no lo ves, toca antes ··· (abajo a la derecha). En iPad está arriba a la derecha";
}
