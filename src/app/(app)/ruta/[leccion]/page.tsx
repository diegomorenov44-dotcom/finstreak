import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { aplanar, cargarCurso } from "@/lib/curso/loader";
import { estados } from "@/lib/curso/progreso";
import { puedeAcceder } from "@/lib/curso/acceso";
import Reproductor from "./Reproductor";

interface Props {
  params: Promise<{ leccion: string }>;
}

export default async function LeccionPage({ params }: Props) {
  const { leccion: id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const curso = await cargarCurso();
  if (!curso) redirect("/ruta");
  if (!puedeAcceder(curso.indice.acceso)) redirect("/ruta");
  const plana = aplanar(curso);
  const idx = plana.findIndex((l) => l.id === id);
  if (idx < 0) redirect("/ruta");

  const { data: filas } = await supabase.from("lesson_progress").select("lesson_id").eq("user_id", user.id);
  const hechas = new Set((filas ?? []).map((f) => f.lesson_id as string));
  const estado = estados(plana, hechas).get(id);
  if (estado === "bloqueada") redirect("/ruta");

  return (
    <Reproductor
      key={id}
      leccion={plana[idx]}
      yaCompletada={estado === "completada"}
      siguienteId={plana[idx + 1]?.id ?? null}
    />
  );
}
