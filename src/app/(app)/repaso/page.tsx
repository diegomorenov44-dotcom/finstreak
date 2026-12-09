import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { aplanar, cargarCurso } from "@/lib/curso/loader";
import { puedeAcceder } from "@/lib/curso/acceso";
import { esEjercicio, sortear } from "@/lib/curso/ejercicios";
import { leerVencidos, N_REPASO } from "@/lib/curso/aprendizaje";
import type { Bloque } from "@/lib/curso/types";
import Repaso, { type ItemRepaso } from "./Repaso";

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ lecciones?: string }>;
}

export default async function RepasoPage({ searchParams }: Props) {
  const { lecciones } = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const curso = await cargarCurso();
  if (!curso || !puedeAcceder(curso.indice.acceso)) redirect("/ruta");

  // Solo lectura: la RLS ya permite al usuario ver su propio progreso.
  const { data: filas } = await supabase.from("lesson_progress").select("lesson_id").eq("user_id", user.id);
  const hechas = new Set((filas ?? []).map((f) => f.lesson_id as string));
  const plana = aplanar(curso);

  // Nodo de repaso de la ruta: ?lecciones=a,b,c limita el repaso a esas lecciones (si ya están completadas).
  const filtro = lecciones ? new Set(lecciones.split(",").slice(0, 10)) : null;
  const elegibles = plana.filter((l) => hechas.has(l.id) && (!filtro || filtro.has(l.id)));
  const porId = new Map(elegibles.map((l) => [l.id, l]));

  const pool: ItemRepaso[] = elegibles.flatMap((l) =>
    l.bloques.flatMap((b: Bloque, i) => (esEjercicio(b) ? [{ lessonId: l.id, idx: i, bloque: b, vencido: false }] : [])),
  );
  const clave = (x: { lessonId: string; idx: number }) => `${x.lessonId}#${x.idx}`;

  // 1) Vencidos y más fallados (si el SQL v2 no está aplicado, no hay ninguno). 2) Relleno con sorteo.
  const elegidos: ItemRepaso[] = [];
  const usados = new Set<string>();
  for (const v of await leerVencidos(supabase, user.id)) {
    const l = porId.get(v.lesson_id);
    const b = l?.bloques[v.ejercicio_idx];
    if (!l || !b || !esEjercicio(b)) continue;
    const it = { lessonId: l.id, idx: v.ejercicio_idx, bloque: b, vencido: true };
    usados.add(clave(it));
    elegidos.push(it);
    if (elegidos.length >= N_REPASO) break;
  }
  const nVencidos = elegidos.length;
  if (elegidos.length < N_REPASO) {
    elegidos.push(...sortear(pool.filter((x) => !usados.has(clave(x))), N_REPASO - elegidos.length));
  }

  if (elegidos.length === 0) {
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
  return <Repaso items={elegidos} nVencidos={nVencidos} />;
}
