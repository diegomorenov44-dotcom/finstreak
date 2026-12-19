import type { SupabaseClient } from "@supabase/supabase-js";
import { cargarCurso } from "@/lib/curso/loader";
import { fechaModuloCompleto, type FilaProgreso } from "@/lib/curso/diploma";
import { calcularInsignias, mejorRacha, type EstadoInsignias } from "@/lib/insignias";
import { hoyMadrid } from "@/lib/recordatorioRacha";

/** Lee el progreso del usuario y calcula sus insignias. No necesita tablas nuevas. */
export async function leerInsignias(supabase: SupabaseClient, userId: string, rachaActual: number): Promise<EstadoInsignias | null> {
  const curso = await cargarCurso();
  if (!curso) return null;
  const [{ data: filas }, actividad] = await Promise.all([
    supabase.from("lesson_progress").select("lesson_id, completed_at, convalidada").eq("user_id", userId),
    // daily_activity existe si se aplicó aprendizaje-v2.sql; si no, se ignora.
    supabase.from("daily_activity").select("day").eq("user_id", userId).then((r) => (r.error ? [] : (r.data ?? []) as { day: string }[]), () => []),
  ]);
  const progreso = (filas ?? []) as FilaProgreso[];
  const hechas = progreso.filter((f) => !f.convalidada);
  const dias = [
    ...hechas.filter((f) => f.completed_at).map((f) => hoyMadrid(new Date(f.completed_at as string))),
    ...actividad.map((a) => String(a.day).slice(0, 10)),
  ];
  return calcularInsignias({
    modulosCompletos: curso.modulos.filter((m) => fechaModuloCompleto(m, progreso)).map((m) => m.id),
    todosLosModulos: curso.modulos.map((m) => m.id),
    lecciones: hechas.length,
    mejorRacha: mejorRacha(dias, rachaActual),
  });
}
