import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { aplanar, cargarCurso } from "@/lib/curso/loader";
import { puedeAcceder } from "@/lib/curso/acceso";
import { esEjercicio, sortear } from "@/lib/curso/ejercicios";
import type { Bloque } from "@/lib/curso/types";
import Repaso from "./Repaso";

const N_EJERCICIOS = 15;

export const dynamic = "force-dynamic";

function elegirEjercicios(plana: ReturnType<typeof aplanar>, hechas: Set<string>): Bloque[] {
  const pool = plana.filter((l) => hechas.has(l.id)).flatMap((l) => l.bloques.filter(esEjercicio));
  return sortear(pool, N_EJERCICIOS);
}

export default async function RepasoPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const curso = await cargarCurso();
  if (!curso || !puedeAcceder(curso.indice.acceso)) redirect("/ruta");

  // Solo lectura: la RLS ya permite al usuario ver su propio progreso.
  const { data: filas } = await supabase.from("lesson_progress").select("lesson_id").eq("user_id", user.id);
  const hechas = new Set((filas ?? []).map((f) => f.lesson_id as string));
  const bloques = elegirEjercicios(aplanar(curso), hechas);

  if (bloques.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display font-bold text-2xl mb-2" style={{ color: "var(--text-main)" }}>Repaso</h1>
        <p className="mb-6" style={{ color: "var(--text-secondary)" }}>
          Aún no has completado ninguna lección con ejercicios. Termina una y vuelve aquí a repasarla.
        </p>
        <Link href="/ruta" className="inline-block bg-accent-solid hover:bg-accent-hover text-white font-bold py-3 px-6 rounded-xl">Empezar el curso</Link>
      </div>
    );
  }
  return <Repaso bloques={bloques} />;
}
