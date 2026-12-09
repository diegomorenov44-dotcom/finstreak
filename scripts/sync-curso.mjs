// Genera supabase/generated/lesson-catalog-data.sql a partir de content/curso/.
// No toca ninguna base de datos: el SQL se ejecuta a mano en Supabase.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, basename } from "node:path";

const dir = join(process.cwd(), "content", "curso");
const indice = JSON.parse(readFileSync(join(dir, "indice.json"), "utf8"));
const filas = [];
const banco = [];
const vistos = new Set();
let orden = 0;
for (const m of indice.modulos) {
  if (basename(m.archivo) !== m.archivo) throw new Error(`Archivo no válido: ${m.archivo}`);
  let mod;
  try { mod = JSON.parse(readFileSync(join(dir, m.archivo), "utf8")); }
  catch { console.warn(`Omitido ${m.id}: no se pudo leer ${m.archivo}`); continue; }
  for (const l of mod.lecciones ?? []) {
    if (!/^[a-z0-9-]{1,40}$/.test(l.id)) throw new Error(`id de lección no válido: ${l.id}`);
    if (vistos.has(l.id)) throw new Error(`id de lección duplicado: ${l.id}`);
    if (!Number.isInteger(l.xp) || l.xp < 0 || l.xp > 500) throw new Error(`xp fuera de rango en ${l.id}`);
    vistos.add(l.id);
    filas.push(`  ('${l.id}', ${l.xp}, ${orden++})`);
    // Solución de los ejercicios corregibles para el examen de salto (no se expone a la app).
    (l.bloques ?? []).forEach((b, i) => {
      let sol = null, tol = 0;
      if (b.tipo === "quiz" || b.tipo === "huecos") sol = b.correcta;
      else if (b.tipo === "vf") sol = b.correcta ? 1 : 0;
      else if (b.tipo === "numero") { sol = b.respuesta; tol = b.tolerancia ?? 0; }
      if (sol === null) return;
      if (!Number.isFinite(Number(sol)) || !Number.isFinite(Number(tol))) throw new Error(`solución no numérica en ${l.id}#${i}`);
      banco.push(`  ('${l.id}', ${i}, '${b.tipo}', ${Number(sol)}, ${Number(tol)})`);
    });
  }
}
const sql = `-- GENERADO por npm run sync-curso (${new Date().toISOString().slice(0, 10)}). No editar a mano.
-- Ejecutar en Supabase SQL Editor DESPUÉS de lesson-progress.sql, seguridad-xp.sql y saltar-nivel.sql.
INSERT INTO lesson_catalog (id, xp, orden) VALUES
${filas.join(",\n")}
ON CONFLICT (id) DO UPDATE SET xp = EXCLUDED.xp, orden = EXCLUDED.orden;
DELETE FROM lesson_catalog WHERE id NOT IN (${[...vistos].map((v) => `'${v}'`).join(", ")});
DELETE FROM examen_banco;
INSERT INTO examen_banco (lesson_id, idx, tipo, solucion, tolerancia) VALUES
${banco.join(",\n")};
`;
mkdirSync(join(process.cwd(), "supabase", "generated"), { recursive: true });
writeFileSync(join(process.cwd(), "supabase", "generated", "lesson-catalog-data.sql"), sql);
console.log(`${filas.length} lecciones, ${banco.length} ejercicios corregibles -> supabase/generated/lesson-catalog-data.sql`);
