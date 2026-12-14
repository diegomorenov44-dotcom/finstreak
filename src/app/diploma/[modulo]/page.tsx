import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { cargarCurso } from "@/lib/curso/loader";
import { datosDiploma, fechaLarga, fechaModuloCompleto, FIRMA_IMG, FIRMANTE, type FilaProgreso } from "@/lib/curso/diploma";
import { origenPeticion } from "@/lib/curso/origen";
import Diploma from "@/components/diploma/Diploma";
import Barra from "@/components/diploma/Barra";
import Marco from "@/components/diploma/Marco";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tu diploma · FinStreak", robots: { index: false } };

export default async function DiplomaPage({ params }: { params: Promise<{ modulo: string }> }) {
  const { modulo } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const curso = await cargarCurso();
  const m = curso?.modulos.find((x) => x.id === modulo);
  if (!curso || !m) redirect("/ruta");

  const [{ data: filas }, { data: perfil }] = await Promise.all([
    supabase.from("lesson_progress").select("lesson_id, completed_at, convalidada").eq("user_id", user.id),
    supabase.from("profiles").select("full_name, username").eq("id", user.id).single(),
  ]);
  const fecha = fechaModuloCompleto(m, (filas ?? []) as FilaProgreso[]);

  if (!fecha) {
    return (
      <Marco>
        <div className="mx-auto max-w-md py-16 text-center text-cream">
          <h1 className="font-display text-2xl font-bold mb-2">Aún no tienes este diploma</h1>
          <p className="mb-6 opacity-80">Completa todas las lecciones del módulo {m.n}, «{m.titulo}», para conseguirlo. Las lecciones convalidadas con el examen de salto no cuentan: el diploma acredita el módulo hecho.</p>
          <Link href="/ruta" className="inline-block rounded-xl bg-gold px-6 py-3 font-bold text-ink">Ir a la ruta</Link>
        </div>
      </Marco>
    );
  }

  const nombre = (perfil?.full_name || perfil?.username || "Participante").trim();
  const d = datosDiploma(curso, m, nombre, fecha, await origenPeticion());
  return (
    <Marco>
      <Barra urlVerificacion={d.urlVerificacion} />
      <Diploma d={d} fechaTexto={fechaLarga(fecha)} firmante={FIRMANTE} firmaImg={FIRMA_IMG} />
      <p className="no-print mt-5 text-center text-sm text-cream/70">
        El nombre sale de tu perfil. ¿No es el correcto? <Link href="/profile" className="font-semibold text-gold">Cámbialo en tu perfil</Link>.
      </p>
    </Marco>
  );
}
