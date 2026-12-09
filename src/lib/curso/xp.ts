import type { SupabaseClient } from "@supabase/supabase-js";
import { nuevaRacha, hoyLocal } from "./progreso";

/** Guarda la lección y suma XP/racha solo la primera vez. Devuelve los XP concedidos. */
export async function completarLeccion(
  supabase: SupabaseClient,
  userId: string,
  leccionId: string,
  xp: number,
  aciertos: number,
): Promise<{ xp: number; repetida: boolean; error?: string }> {
  const { error } = await supabase
    .from("lesson_progress")
    .insert({ user_id: userId, lesson_id: leccionId, score: aciertos, xp_earned: xp });
  if (error) {
    if (error.code === "23505") return { xp: 0, repetida: true };
    return { xp: 0, repetida: false, error: error.message };
  }
  const { data: p } = await supabase.from("profiles").select("xp, streak, last_activity_date").eq("id", userId).single();
  if (p) {
    await supabase.from("profiles").update({
      xp: p.xp + xp,
      streak: nuevaRacha(p.streak, p.last_activity_date),
      last_activity_date: hoyLocal(),
    }).eq("id", userId);
  }
  return { xp, repetida: false };
}
