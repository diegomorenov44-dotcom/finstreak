import { promises as fs } from "node:fs";
import path from "node:path";
import { mostrarEjemplos } from "@/lib/noticias/destacadas";
import { aplanar, cargarCurso } from "@/lib/curso/loader";

export interface Video {
  id: string;
  titulo: string;
  tema: string;
  duracionSeg: number | null;
  ejemplo: boolean;
  /** Solo si la lección existe en el curso. */
  leccion: { id: string; titulo: string } | null;
}

const ID_YOUTUBE = /^[A-Za-z0-9_-]{11}$/;

/** Lee content/videos.json. Descarta entradas mal formadas y lecciones inexistentes (sin romper el feed). */
export async function cargarVideos(): Promise<Video[]> {
  try {
    const raw = await fs.readFile(path.join(process.cwd(), "content", "videos.json"), "utf8");
    const lista = (JSON.parse(raw) as { videos?: unknown }).videos;
    if (!Array.isArray(lista)) return [];
    const curso = await cargarCurso();
    const lecciones = new Map((curso ? aplanar(curso) : []).map((l) => [l.id, l.titulo]));
    const verEj = mostrarEjemplos();
    const out: Video[] = [];
    for (const v of lista) {
      if (!v || typeof v !== "object") continue;
      const ejemplo = v.ejemplo === true;
      if (typeof v.id !== "string" || !ID_YOUTUBE.test(v.id)) continue;
      if (typeof v.titulo !== "string" || !v.titulo.trim()) continue;
      if (ejemplo && !verEj) continue;
      const lid = typeof v.leccion === "string" ? v.leccion : null;
      out.push({
        id: v.id,
        titulo: v.titulo.trim(),
        tema: typeof v.tema === "string" && v.tema.trim() ? v.tema.trim() : "Finanzas",
        duracionSeg: typeof v.duracionSeg === "number" && v.duracionSeg > 0 ? Math.round(v.duracionSeg) : null,
        ejemplo,
        leccion: lid && lecciones.has(lid) ? { id: lid, titulo: lecciones.get(lid)! } : null,
      });
    }
    return out;
  } catch {
    return [];
  }
}
