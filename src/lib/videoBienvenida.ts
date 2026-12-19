/**
 * Vídeo de bienvenida: se ve una sola vez (marca en localStorage, sin tocar Supabase).
 * Lógica pura, sin DOM, para poder probarla.
 */

export const CLAVE_VIDEO = "finstreak-video-bienvenida-visto";
/** Evento para volver a abrir el vídeo desde el Perfil o la ayuda. */
export const EVENTO_VER_VIDEO = "finstreak:ver-video";

export const CREDITO_MUSICA = {
  texto: "\"Simplicity\" by Scott Buckley - CC BY 4.0 (pista editada: recortada a 55 s, sin un fragmento central)",
  web: "www.scottbuckley.com.au",
  url: "https://www.scottbuckley.com.au",
};

/** ¿Hay que enseñar el vídeo solo? Sí si nunca se marcó como visto. */
export function debeMostrar(guardado: string | null): boolean {
  return guardado !== "1";
}

export type FuenteVideo = { src: string; poster: string; vertical: boolean };

/** Vertical en móviles y pantallas estrechas; horizontal en pantallas anchas y apaisadas. */
export function elegirFuente(ancho: number, alto: number): FuenteVideo {
  const ancha = ancho >= 768 && ancho > alto;
  return ancha
    ? { src: "/video/bienvenida-horizontal.mp4", poster: "/video/bienvenida-horizontal.jpg", vertical: false }
    : { src: "/video/bienvenida-vertical.mp4", poster: "/video/bienvenida-vertical.jpg", vertical: true };
}
