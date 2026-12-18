import { createClient } from "@/lib/supabase/server";
import { BUCKET, type Logro } from "@/lib/logros";
import Moderacion, { type ItemModeracion } from "./Moderacion";

export const dynamic = "force-dynamic";

// Cola de moderación del muro: fotos pendientes y logros denunciados. El layout de (admin) ya exige is_admin.
export default async function AdminLogrosPage() {
  const supabase = await createClient();

  const [{ data: pendientes }, { data: denuncias }] = await Promise.all([
    supabase.from("logros").select("*").eq("foto_estado", "pendiente").order("created_at", { ascending: true }).limit(50),
    supabase.from("denuncias").select("logro_id, motivo, created_at").eq("resuelta", false).order("created_at", { ascending: true }).limit(100),
  ]);

  const idsDenunciados = [...new Set((denuncias ?? []).map((d) => d.logro_id as string))];
  const { data: denunciados } = idsDenunciados.length
    ? await supabase.from("logros").select("*").in("id", idsDenunciados)
    : { data: [] as Logro[] };

  const todos = [...((pendientes ?? []) as Logro[]), ...((denunciados ?? []) as Logro[])];
  const autoresIds = [...new Set(todos.map((l) => l.user_id))];
  const { data: autores } = autoresIds.length
    ? await supabase.from("profiles").select("id, username").in("id", autoresIds)
    : { data: [] as { id: string; username: string }[] };

  const rutas = todos.filter((l) => l.foto_path).map((l) => l.foto_path!);
  const urls = new Map<string, string>();
  if (rutas.length) {
    const { data } = await supabase.storage.from(BUCKET).createSignedUrls([...new Set(rutas)], 900);
    for (const d of data ?? []) if (d.path && d.signedUrl) urls.set(d.path, d.signedUrl);
  }

  const usuario = new Map((autores ?? []).map((a) => [a.id, a.username]));
  const item = (l: Logro): ItemModeracion => ({
    ...l,
    username: usuario.get(l.user_id) ?? "",
    fotoUrl: l.foto_path ? urls.get(l.foto_path) ?? null : null,
    motivos: (denuncias ?? []).filter((d) => d.logro_id === l.id).map((d) => d.motivo as string),
  });

  return (
    <div className="max-w-3xl">
      <h1 className="font-display font-bold text-2xl text-gray-900 mb-2">Muro de logros: moderación</h1>
      <p className="text-sm text-gray-500 mb-8">
        Aprueba solo fotos sin caras, sin lugares reconocibles, sin documentos ni datos de cuentas (ver /normas).
      </p>
      <Moderacion pendientes={((pendientes ?? []) as Logro[]).map(item)} denunciados={((denunciados ?? []) as Logro[]).map(item)} />
    </div>
  );
}
