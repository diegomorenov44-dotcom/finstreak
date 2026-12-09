import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { aplanar, cargarCurso } from "@/lib/curso/loader";
import { puedeAcceder } from "@/lib/curso/acceso";
import { destinosSalto, prepararExamen } from "@/lib/curso/salto";
import Examen from "./Examen";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ modulo: string }>;
}

export default async function SaltarPage({ params }: Props) {
  const { modulo } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const curso = await cargarCurso();
  if (!curso || !puedeAcceder(curso.indice.acceso)) redirect("/ruta");

  const { data: filas } = await supabase.from("lesson_progress").select("lesson_id").eq("user_id", user.id);
  const hechas = new Set((filas ?? []).map((f) => f.lesson_id as string));
  const plana = aplanar(curso);
  const destino = destinosSalto(curso, plana, hechas).find((d) => d.moduloId === modulo);
  if (!destino) redirect("/ruta");

  const preguntas = prepararExamen(plana, destino.primeraLeccion, hechas);
  if (!preguntas) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display font-bold text-2xl mb-2" style={{ color: "var(--text-main)" }}>Te falta muy poco</h1>
        <p className="mb-6" style={{ color: "var(--text-secondary)" }}>
          Quedan pocas lecciones hasta el módulo {destino.moduloN}: no hay preguntas suficientes para un examen. Hazlas y llegarás enseguida.
        </p>
        <Link href="/ruta" className="inline-block bg-accent-solid hover:bg-accent-hover text-white font-bold py-3 px-6 rounded-xl">Volver a la ruta</Link>
      </div>
    );
  }

  return <Examen destino={destino} preguntas={preguntas} />;
}
