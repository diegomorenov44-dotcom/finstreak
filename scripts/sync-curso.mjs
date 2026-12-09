// Genera supabase/generated/lesson-catalog-data.sql a partir de content/curso/.
// No toca ninguna base de datos: el SQL se ejecuta a mano en Supabase.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, basename } from "node:path";

const dir = join(process.cwd(), "content", "curso");
const indice = JSON.parse(readFileSync(join(dir, "indice.json"), "utf8"));
const filas = [];
const vistos = new Set();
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
    filas.push(`  ('${l.id}', ${l.xp})`);
  }
}
const sql = `-- GENERADO por npm run sync-curso (${new Date().toISOString().slice(0, 10)}). No editar a mano.
-- Ejecutar en Supabase SQL Editor DESPUÉS de lesson-progress.sql y seguridad-xp.sql.
INSERT INTO lesson_catalog (id, xp) VALUES
${filas.join(",\n")}
ON CONFLICT (id) DO UPDATE SET xp = EXCLUDED.xp;
DELETE FROM lesson_catalog WHERE id NOT IN (${[...vistos].map((v) => `'${v}'`).join(", ")});
`;
mkdirSync(join(process.cwd(), "supabase", "generated"), { recursive: true });
writeFileSync(join(process.cwd(), "supabase", "generated", "lesson-catalog-data.sql"), sql);
console.log(`${filas.length} lecciones -> supabase/generated/lesson-catalog-data.sql`);
