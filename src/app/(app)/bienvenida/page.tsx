import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, Flame, Star, Smartphone, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import InstalarApp from "@/components/InstalarApp";
import { NEWSLETTER_SUSCRIPCION } from "@/lib/newsletter";

/** Pantalla de bienvenida tras el registro (sustituye al correo de bienvenida mientras no haya dominio propio). */
export default async function BienvenidaPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle();
  const nombre = profile?.full_name?.split(" ")[0] || (user.user_metadata?.full_name as string | undefined)?.split(" ")[0];

  const pasos = [
    { icono: BookOpen, titulo: "Lecciones de 8 a 10 minutos", texto: "Cortas y prácticas, con ejercicios: si fallas, la pregunta vuelve hasta que la domines." },
    { icono: Flame, titulo: "Tu racha diaria", texto: "Una lección al día mantiene viva tu racha. La constancia vale más que los atracones." },
    { icono: Star, titulo: "Puntos de experiencia", texto: "Cada lección superada suma XP y te hace subir de nivel." },
  ];

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <p className="text-5xl mb-4" aria-hidden="true">🎉</p>
      <h1 className="font-display font-bold text-3xl" style={{ color: "var(--text-main)" }}>
        ¡Bienvenido/a a FinStreak{nombre ? `, ${nombre}` : ""}!
      </h1>
      <p className="mt-3" style={{ color: "var(--text-muted)" }}>
        Vas a aprender a manejar tu dinero desde cero: presupuesto, ahorro, bancos, nómina, impuestos, deuda e inversión.
        Todo gratis y a tu ritmo.
      </p>

      <ul className="mt-8 space-y-4">
        {pasos.map(({ icono: Icono, titulo, texto }) => (
          <li key={titulo} className="flex gap-4 rounded-2xl border p-4"
            style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
            <Icono className="w-6 h-6 text-accent shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="font-bold" style={{ color: "var(--text-main)" }}>{titulo}</h2>
              <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>{texto}</p>
            </div>
          </li>
        ))}
      </ul>

      <Link href="/ruta/m01-l01"
        className="mt-8 block w-full text-center bg-accent-solid hover:bg-accent-hover text-white font-bold py-4 rounded-xl text-lg">
        Empezar la primera lección
      </Link>
      <Link href="/dashboard" className="mt-3 block text-center text-sm underline" style={{ color: "var(--text-muted)" }}>
        Ir al inicio
      </Link>

      <div className="mt-10 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold" style={{ color: "var(--text-main)" }}>
          <Smartphone className="w-4 h-4" aria-hidden="true" /> Llévala en el móvil
        </div>
        <InstalarApp className="text-[var(--text-main)]" />
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          Si no ves el botón de instalar: en Android, menú ⋮ → «Instalar aplicación»; en iPhone, Compartir → «Añadir a pantalla de inicio».
        </p>
        <a href={NEWSLETTER_SUSCRIPCION} target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-2 text-sm underline text-accent">
          <Mail className="w-4 h-4" aria-hidden="true" /> Newsletter gratis de los jueves: resumen económico y una píldora para aprender
        </a>
      </div>

      <p className="mt-10 text-xs" style={{ color: "var(--text-muted)" }}>
        Contenido educativo, no es asesoramiento financiero.
      </p>
    </div>
  );
}
