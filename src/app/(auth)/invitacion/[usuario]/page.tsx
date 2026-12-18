import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { limpiarUsuario } from "@/lib/invitacion";
import GuardarInvitacion from "./GuardarInvitacion";

export const metadata = { title: "Te han invitado a FinStreak" };

interface Props { params: Promise<{ usuario: string }> }

// Página pública del enlace de invitación. Si ya hay sesión, pasa directa a Amigos con la invitación.
export default async function InvitacionPage({ params }: Props) {
  const { usuario: bruto } = await params;
  const usuario = limpiarUsuario(bruto);
  if (!usuario) redirect("/");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect(`/friends?invita=${encodeURIComponent(usuario)}`);

  return (
    <div className="w-full max-w-md">
      <GuardarInvitacion usuario={usuario} />
      <div className="bg-white/5 border border-white/10 rounded-3xl p-8 text-center">
        <p className="text-4xl mb-3" aria-hidden>🔥</p>
        <h1 className="font-display font-bold text-2xl text-white mb-2">
          <span className="text-gold">@{usuario}</span> te invita a FinStreak
        </h1>
        <p className="text-gray-300 text-sm mb-6">
          Un curso de finanzas gratis en lecciones de minutos, con retos y rachas. Cuando entres, podréis añadiros como amigos y compararos en el ranking.
        </p>
        <Link href="/register"
          className="block w-full bg-gold hover:bg-gold-hover text-ink font-bold py-3.5 rounded-xl transition-colors">
          Crear cuenta gratis
        </Link>
        <Link href="/login" className="block mt-3 text-sm text-gold hover:underline font-medium">
          Ya tengo cuenta: iniciar sesión
        </Link>
        <p className="text-xs text-gray-500 mt-6">Para mayores de 14 años. Educación financiera, no asesoramiento.</p>
      </div>
    </div>
  );
}
