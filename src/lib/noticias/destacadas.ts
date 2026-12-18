import { promises as fs } from "node:fs";
import path from "node:path";

export interface Destacada {
  ejemplo?: boolean;
  fecha: string;
  titulo: string;
  fuente: string;
  url: string;
  bolsillo: string;
}

/** Mostrar los marcadores EJEMPLO: en desarrollo siempre; en producción solo con MOSTRAR_EJEMPLOS=1. */
export function mostrarEjemplos(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.MOSTRAR_EJEMPLOS === "1";
}

function esHttps(u: unknown): u is string {
  if (typeof u !== "string") return false;
  try { return new URL(u).protocol === "https:"; } catch { return false; }
}

/** Lee content/noticias-destacadas.json. Tolerante: si falta o está roto, devuelve []. */
export async function cargarDestacadas(): Promise<Destacada[]> {
  try {
    const raw = await fs.readFile(path.join(process.cwd(), "content", "noticias-destacadas.json"), "utf8");
    const lista = (JSON.parse(raw) as { destacadas?: unknown }).destacadas;
    if (!Array.isArray(lista)) return [];
    const verEj = mostrarEjemplos();
    return lista
      .filter((d): d is Destacada =>
        !!d && typeof d === "object" &&
        typeof d.titulo === "string" && d.titulo.trim() !== "" &&
        typeof d.bolsillo === "string" && d.bolsillo.trim() !== "" &&   // sin texto a mano, no se muestra
        typeof d.fuente === "string" && esHttps(d.url) && typeof d.fecha === "string")
      .filter((d) => verEj || !d.ejemplo)
      .sort((a, b) => b.fecha.localeCompare(a.fecha))
      .slice(0, 5);
  } catch {
    return [];
  }
}
