import type { Metadata } from "next";
import Link from "next/link";
import { contactoEmail } from "@/components/PieDePagina";

export const metadata: Metadata = {
  title: "Eliminar tu cuenta · FinStreak",
  description: "Cómo eliminar tu cuenta de FinStreak y todos tus datos.",
};

/** Página pública (sin sesión). Es la URL de «eliminación de cuenta» que se declara en Google Play Console. */
export default function EliminarCuentaPublicaPage() {
  const email = contactoEmail();
  const asunto = encodeURIComponent("Eliminar mi cuenta de FinStreak");
  return (
    <div className="w-full max-w-xl">
      <div className="bg-white/5 border border-white/10 rounded-3xl p-8 space-y-4 text-gray-300 text-sm">
        <h1 className="font-display font-bold text-2xl text-white">Eliminar tu cuenta de FinStreak</h1>
        <p>
          FinStreak es la app del curso «Finanzas para Empezar» de Arquitectura Financiera.
          Puedes eliminar tu cuenta y todos tus datos cuando quieras.
        </p>

        <h2 className="font-bold text-white text-base pt-2">Opción 1: desde la app (inmediato)</h2>
        <ol className="list-decimal pl-6 space-y-1">
          <li><Link href="/login" className="underline text-gold">Inicia sesión</Link> en FinStreak.</li>
          <li>Abre <strong className="text-white">Perfil</strong>.</li>
          <li>Baja hasta <strong className="text-white">Eliminar mi cuenta</strong>, escribe <strong className="text-white">ELIMINAR</strong> y pulsa el botón rojo.</li>
        </ol>
        <p>La cuenta se borra en el momento y se cierra tu sesión.</p>

        <h2 className="font-bold text-white text-base pt-2">Opción 2: por correo</h2>
        {email ? (
          <p>
            Si no puedes entrar en la app, escribe a{" "}
            <a href={`mailto:${email}?subject=${asunto}`} className="underline text-gold">{email}</a>{" "}
            desde el email con el que te registraste, con el asunto «Eliminar mi cuenta de FinStreak».
          </p>
        ) : (
          <p>
            Si no puedes entrar en la app, envía un mensaje directo a{" "}
            <a href="https://www.instagram.com/arquitectura_financieralife" target="_blank" rel="noopener noreferrer" className="underline text-gold">@arquitectura_financieralife</a>{" "}
            en Instagram indicando el email con el que te registraste.
          </p>
        )}
        <p>Comprobaremos que la cuenta es tuya y la eliminaremos en un plazo máximo de <strong className="text-white">30 días</strong>. Te avisaremos cuando esté hecho.</p>

        <h2 className="font-bold text-white text-base pt-2">Qué se borra</h2>
        <ul className="list-disc pl-6 space-y-1">
          <li>Tu cuenta: email, contraseña, nombre o apodo y nombre de usuario.</li>
          <li>Tu progreso: lecciones, respuestas, repasos, XP y racha.</li>
          <li>Tus retos, hábitos y amistades.</li>
          <li>Tus diplomas: no podrás volver a generarlos.</li>
          <li>Tu suscripción a la newsletter, si la tenías.</li>
        </ul>
        <p>No guardamos copias de tus datos después del borrado. Es definitivo y no se puede deshacer.</p>

        <p className="pt-2">
          Más información en la <Link href="/privacidad" className="underline text-gold">política de privacidad</Link>.
        </p>
      </div>
    </div>
  );
}
