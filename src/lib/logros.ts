// Muro de logros: solo amigos, foto con revisión previa y solo reacciones (decisión de Diego, 2026-12-18).
// Tablas y permisos en supabase/logros.sql.

export type TipoLogro = "modulo" | "racha" | "reto" | "objetivo";
export type EstadoFoto = "sin" | "pendiente" | "aprobada" | "rechazada";
export type TipoReaccion = "aplauso" | "fuego" | "fuerza";
export type MotivoDenuncia = "inapropiado" | "datos_personales" | "acoso" | "spam" | "otro";

export interface Logro {
  id: string;
  user_id: string;
  tipo: TipoLogro;
  titulo: string;
  texto: string | null;
  foto_path: string | null;
  foto_estado: EstadoFoto;
  oculto: boolean;
  created_at: string;
}

export interface LogroVista extends Logro {
  autor: { username: string; full_name: string | null };
  fotoUrl: string | null;
  reacciones: Record<TipoReaccion, number>;
  mias: TipoReaccion[];
}

export const TIPOS: Record<TipoLogro, { emoji: string; nombre: string }> = {
  modulo: { emoji: "🎓", nombre: "Módulo terminado" },
  racha: { emoji: "🔥", nombre: "Racha" },
  reto: { emoji: "🏆", nombre: "Reto superado" },
  objetivo: { emoji: "🎯", nombre: "Objetivo cumplido" },
};

export const REACCIONES: { id: TipoReaccion; emoji: string; nombre: string }[] = [
  { id: "aplauso", emoji: "👏", nombre: "Aplauso" },
  { id: "fuego", emoji: "🔥", nombre: "¡Fuego!" },
  { id: "fuerza", emoji: "💪", nombre: "A por más" },
];

export const MOTIVOS: { id: MotivoDenuncia; nombre: string }[] = [
  { id: "datos_personales", nombre: "Enseña datos personales (cara, dirección, cuentas, documentos)" },
  { id: "inapropiado", nombre: "Contenido inapropiado" },
  { id: "acoso", nombre: "Acoso o burla" },
  { id: "spam", nombre: "Publicidad o spam" },
  { id: "otro", nombre: "Otro motivo" },
];

export const LIMITES = { titulo: 80, texto: 280, ladoFoto: 1280, bytesFoto: 1024 * 1024 };

/** Ideas de objetivos para quien no sabe qué compartir. */
export const IDEAS_OBJETIVO = [
  "He ahorrado mi primer mes de colchón",
  "He hecho mi primer presupuesto",
  "Un mes apuntando todos mis gastos",
  "He entendido mi primera nómina",
  "He hecho mi primera declaración de la renta",
  "He cancelado una suscripción que no usaba",
];

export const BUCKET = "logros";

/**
 * Reduce la foto a 1280 px de lado como mucho y la vuelve a codificar en WebP.
 * Al pasar por un canvas se pierden los metadatos EXIF (incluida la ubicación GPS).
 */
export async function prepararFoto(archivo: File): Promise<Blob> {
  if (!archivo.type.startsWith("image/")) throw new Error("Eso no es una imagen.");
  const bitmap = await createImageBitmap(archivo);
  const escala = Math.min(1, LIMITES.ladoFoto / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * escala);
  const h = Math.round(bitmap.height * escala);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("No se pudo preparar la foto.");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  for (const calidad of [0.82, 0.7, 0.55]) {
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", calidad));
    if (blob && blob.size <= LIMITES.bytesFoto) return blob;
  }
  throw new Error("La foto pesa demasiado incluso reducida. Prueba con otra.");
}

export function haceCuanto(iso: string, ahora = Date.now()): string {
  const min = Math.max(0, Math.round((ahora - new Date(iso).getTime()) / 60000));
  if (min < 1) return "ahora";
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  if (d < 7) return `hace ${d} ${d === 1 ? "día" : "días"}`;
  return new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "short" });
}
