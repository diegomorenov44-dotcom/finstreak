import { cache } from "react";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { Curso, Indice, Modulo, LeccionPlana } from "./types";

const DIR = path.join(process.cwd(), "content", "curso");

async function leerJson<T>(archivo: string): Promise<T> {
  // El nombre sale del índice: solo se admite un nombre de archivo simple.
  if (archivo !== path.basename(archivo) || !archivo.endsWith(".json")) {
    throw new Error(`Nombre de archivo no válido en el índice: ${archivo}`);
  }
  const txt = await fs.readFile(path.join(DIR, archivo), "utf8");
  return JSON.parse(txt) as T;
}

/** Lee el curso entero (índice + módulos). Un módulo roto no tira la ruta: se omite. */
export const cargarCurso = cache(async (): Promise<Curso | null> => {
  let indice: Indice;
  try {
    indice = await leerJson<Indice>("indice.json");
  } catch {
    return null;
  }
  const modulos: Modulo[] = [];
  for (const m of [...indice.modulos].sort((a, b) => a.n - b.n)) {
    try {
      const mod = await leerJson<Modulo>(m.archivo);
      modulos.push({ ...mod, lecciones: mod.lecciones ?? [], objetivos: mod.objetivos ?? [] });
    } catch (e) {
      console.warn(`Módulo ${m.id} no se pudo leer:`, e);
    }
  }
  return { indice, modulos };
});

export function aplanar(curso: Curso): LeccionPlana[] {
  return curso.modulos.flatMap((m) =>
    m.lecciones.map((l) => ({ ...l, moduloId: m.id, moduloN: m.n, moduloTitulo: m.titulo })),
  );
}
