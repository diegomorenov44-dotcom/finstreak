import type { SupabaseClient } from "@supabase/supabase-js";

// Repaso espaciado, meta diaria y protector de racha. Todo lo que depende de supabase/aprendizaje-v2.sql
// degrada con elegancia: si el SQL aún no está aplicado, estas funciones devuelven null / 0 y la app sigue.

export const N_REPASO = 15;
export const LECCIONES_POR_NODO = 5;

export interface EstadoAprendizaje {
  meta: number;
  leccionesHoy: number;
  repasoHoy: number;
  protector: boolean;
}

export interface RespuestaItem {
  l: string;
  i: number;
  ok: boolean;
}

/** Fecha de hoy en Madrid (AAAA-MM-DD), la misma que usa el SQL. */
export function hoyMadrid(d = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(d);
}

export async function leerEstado(supabase: SupabaseClient): Promise<EstadoAprendizaje | null> {
  try {
    const { data, error } = await supabase.rpc("mi_estado_aprendizaje");
    if (error || !data) return null;
    return {
      meta: Number(data.meta) || 1,
      leccionesHoy: Number(data.lecciones_hoy) || 0,
      repasoHoy: Number(data.repaso_hoy) || 0,
      protector: Boolean(data.protector),
    };
  } catch {
    return null;
  }
}

/** Registra respuestas y programa repasos. Devuelve XP concedidos (solo repaso) o null si no está disponible. */
export async function registrarRespuestas(
  supabase: SupabaseClient,
  origen: "leccion" | "repaso",
  items: RespuestaItem[],
): Promise<number | null> {
  if (items.length === 0) return origen === "repaso" ? 0 : null;
  try {
    const { data, error } = await supabase.rpc("registrar_respuestas", { p_origen: origen, p_items: items.slice(0, 40) });
    if (error) return null;
    return Number(data ?? 0);
  } catch {
    return null;
  }
}

export interface Vencido {
  lesson_id: string;
  ejercicio_idx: number;
  fallos: number;
}

/** Ejercicios que tocan hoy o antes, los más fallados primero. Vacío si la tabla no existe. */
export async function leerVencidos(supabase: SupabaseClient, userId: string, limite = 60): Promise<Vencido[]> {
  try {
    const { data, error } = await supabase
      .from("repaso_programado")
      .select("lesson_id, ejercicio_idx, fallos, proximo")
      .eq("user_id", userId)
      .lte("proximo", hoyMadrid())
      .order("fallos", { ascending: false })
      .order("proximo", { ascending: true })
      .limit(limite);
    if (error || !data) return [];
    return data as Vencido[];
  } catch {
    return [];
  }
}
