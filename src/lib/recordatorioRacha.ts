/**
 * Recordatorio diario de la racha. Lógica pura (sin DOM ni Supabase) para poder probarla.
 * - Aviso push: cada tarde, solo a quien aún no ha hecho actividad hoy (fecha de Madrid, como la racha).
 * - Alternativa sin servidor: un evento diario en el calendario del móvil (Google Calendar o .ics).
 */

export const ZONA = "Europe/Madrid";
/** Hora del aviso (hora de Madrid en invierno). vercel.json lo lanza a las 19:00 UTC, una vez al día
 *  (límite del plan gratuito de Vercel, que además puede retrasarlo dentro de esa hora): 20:00 en invierno, 21:00 en verano. */
export const HORA_AVISO = 20;

/** Fecha de hoy en Madrid, en formato AAAA-MM-DD (igual que profiles.last_activity_date). */
export function hoyMadrid(ahora: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit" }).format(ahora);
}

/** ¿Hay que avisar? Solo si hoy (Madrid) todavía no ha habido actividad. */
export function debeAvisar(ultimaActividad: string | null | undefined, hoy: string): boolean {
  return !ultimaActividad || ultimaActividad < hoy;
}

/** ¿La racha sigue viva hoy? Lo está si la última actividad fue ayer (si fue antes, ya se perdió). */
export function rachaEnJuego(ultimaActividad: string | null | undefined, racha: number, hoy: string): boolean {
  if (!ultimaActividad || racha <= 0) return false;
  const ayer = new Date(`${hoy}T12:00:00Z`);
  ayer.setUTCDate(ayer.getUTCDate() - 1);
  return ultimaActividad === ayer.toISOString().slice(0, 10);
}

export interface TextoAviso { titulo: string; cuerpo: string }

/** Texto de la notificación. Sin datos personales más allá de la cifra de la racha. */
export function textoAviso(racha: number, enJuego: boolean): TextoAviso {
  if (enJuego && racha > 0) {
    const dias = racha === 1 ? "1 día" : `${racha} días`;
    return { titulo: `🔥 Tu racha de ${dias} sigue viva`, cuerpo: "Haz hoy una lección de 3 minutos para no perderla." };
  }
  return { titulo: "🔥 Empieza una racha hoy", cuerpo: "Una lección de 3 minutos y mañana llevas 2 días." };
}

// --- Calendario (alternativa sin notificaciones) -------------------------------------------------

const TITULO_CAL = "FinStreak: lección del día 🔥";
const DESCRIPCION_CAL = "3 minutos para mantener la racha.";

const compacta = (fecha: string) => fecha.replace(/-/g, "");
const hh = (h: number) => String(h).padStart(2, "0");

/** Enlace para crear un evento diario de 10 minutos en Google Calendar, a la hora del aviso (hora de Madrid). */
export function enlaceGoogleCalendar(hoy: string, origen: string, hora = HORA_AVISO): string {
  const d = compacta(hoy);
  const p = new URLSearchParams({
    action: "TEMPLATE",
    text: TITULO_CAL,
    details: `${DESCRIPCION_CAL} ${origen}/ruta`,
    dates: `${d}T${hh(hora)}0000/${d}T${hh(hora)}1000`,
    ctz: ZONA,
    recur: "RRULE:FREQ=DAILY",
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

/** Archivo .ics con el mismo evento diario (Calendario de iPhone, Outlook…), con aviso a la hora. */
export function archivoIcs(hoy: string, origen: string, hora = HORA_AVISO, ahora: Date = new Date()): string {
  const d = compacta(hoy);
  const sello = ahora.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Arquitectura Financiera//FinStreak//ES",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:finstreak-racha-${d}@finstreak`,
    `DTSTAMP:${sello}`,
    `DTSTART;TZID=${ZONA}:${d}T${hh(hora)}0000`,
    `DTEND;TZID=${ZONA}:${d}T${hh(hora)}1000`,
    "RRULE:FREQ=DAILY",
    `SUMMARY:${TITULO_CAL}`,
    `DESCRIPTION:${DESCRIPCION_CAL} ${origen}/ruta`,
    `URL:${origen}/ruta`,
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${TITULO_CAL}`,
    "TRIGGER:PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
