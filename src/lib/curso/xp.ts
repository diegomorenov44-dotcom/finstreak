import type { SupabaseClient } from "@supabase/supabase-js";

/** Concede XP y racha mediante RPC del servidor. El XP lo decide la base de datos, no el cliente. */
export async function completarLeccion(
  supabase: SupabaseClient,
  leccionId: string,
  aciertos: number,
): Promise<{ xp: number; repetida: boolean; error?: string }> {
  const { data, error } = await supabase.rpc("completar_leccion", { p_lesson_id: leccionId, p_aciertos: aciertos });
  if (error) return { xp: 0, repetida: false, error: error.message };
  const xp = Number(data ?? 0);
  return { xp, repetida: xp === 0 };
}

export async function completarReto(
  supabase: SupabaseClient,
  retoId: string,
  score: number,
): Promise<{ xp: number; error?: string }> {
  const { data, error } = await supabase.rpc("completar_reto", { p_challenge_id: retoId, p_score: score });
  if (error) return { xp: 0, error: error.message };
  return { xp: Number(data ?? 0) };
}
