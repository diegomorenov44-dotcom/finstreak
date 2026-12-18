import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { cargarCurso } from "@/lib/curso/loader";
import { fechaModuloCompleto, type FilaProgreso } from "@/lib/curso/diploma";
import { BUCKET, type Logro, type LogroVista, type TipoReaccion, type TipoLogro } from "@/lib/logros";
import LogrosClient, { type Sugerencia } from "./LogrosClient";

export const metadata = { title: "Logros · FinStreak" };

export default async function LogrosPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // La RLS ya filtra: los míos y los de amigos aceptados sin bloqueo (ocultos solo los míos).
  const [{ data: perfil }, { data: filas, error }, { data: amistades }, { data: progreso }, curso] = await Promise.all([
    supabase.from("profiles").select("streak, username, full_name").eq("id", user.id).single(),
    supabase.from("logros").select("*").order("created_at", { ascending: false }).limit(60),
    supabase.from("friendships").select("id").or(`user_id.eq.${user.id},friend_id.eq.${user.id}`).eq("status", "accepted"),
    supabase.from("lesson_progress").select("lesson_id, completed_at, convalidada").eq("user_id", user.id),
    cargarCurso(),
  ]);

  // Si el SQL aún no está aplicado, la página lo dice en lugar de romperse.
  const disponible = !error;
  const logros = (filas ?? []) as Logro[];
  const ids = logros.map((l) => l.id);
  const autoresIds = [...new Set(logros.map((l) => l.user_id))];

  const [{ data: autores }, { data: reacciones }] = await Promise.all([
    autoresIds.length
      ? supabase.from("profiles").select("id, username, full_name").in("id", autoresIds)
      : Promise.resolve({ data: [] as { id: string; username: string; full_name: string | null }[] }),
    ids.length
      ? supabase.from("logro_reacciones").select("logro_id, user_id, tipo").in("logro_id", ids)
      : Promise.resolve({ data: [] as { logro_id: string; user_id: string; tipo: TipoReaccion }[] }),
  ]);

  // Fotos: enlaces firmados de 1 h. Las de amigos solo si están aprobadas (Storage también lo exige).
  const conFoto = logros.filter((l) => l.foto_path && (l.foto_estado === "aprobada" || l.user_id === user.id));
  const urls = new Map<string, string>();
  if (conFoto.length) {
    const { data } = await supabase.storage.from(BUCKET).createSignedUrls(conFoto.map((l) => l.foto_path!), 3600);
    for (const d of data ?? []) if (d.path && d.signedUrl) urls.set(d.path, d.signedUrl);
  }

  const porAutor = new Map((autores ?? []).map((a) => [a.id, a]));
  const vista: LogroVista[] = logros.map((l) => {
    const rs = (reacciones ?? []).filter((r) => r.logro_id === l.id);
    const cuenta = { aplauso: 0, fuego: 0, fuerza: 0 } as Record<TipoReaccion, number>;
    for (const r of rs) cuenta[r.tipo as TipoReaccion] = (cuenta[r.tipo as TipoReaccion] ?? 0) + 1;
    const a = porAutor.get(l.user_id);
    return {
      ...l,
      autor: { username: a?.username ?? "", full_name: a?.full_name ?? null },
      fotoUrl: l.foto_path ? urls.get(l.foto_path) ?? null : null,
      reacciones: cuenta,
      mias: rs.filter((r) => r.user_id === user.id).map((r) => r.tipo as TipoReaccion),
    };
  });

  // Sugerencias a partir de lo que ya ha hecho en la app.
  const sugerencias: Sugerencia[] = [];
  const racha = Number(perfil?.streak ?? 0);
  if (racha >= 3) sugerencias.push({ tipo: "racha" as TipoLogro, titulo: `¡${racha} días seguidos aprendiendo!` });
  if (curso) {
    const hechos = curso.modulos
      .map((m) => ({ m, fecha: fechaModuloCompleto(m, (progreso ?? []) as FilaProgreso[]) }))
      .filter((x) => x.fecha)
      .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
    for (const { m } of hechos.slice(0, 2)) {
      sugerencias.push({ tipo: "modulo", titulo: `He terminado el módulo ${m.n}: ${m.titulo}`.slice(0, 80) });
    }
  }

  return (
    <LogrosClient
      userId={user.id}
      yo={{ username: perfil?.username ?? "", full_name: perfil?.full_name ?? null }}
      logros={vista}
      sugerencias={sugerencias}
      tieneAmigos={(amistades ?? []).length > 0}
      disponible={disponible}
    />
  );
}
