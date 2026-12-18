import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Cuenta eliminada · FinStreak",
  robots: { index: false },
};

/** Confirmación tras eliminar la cuenta desde el perfil (la sesión ya está cerrada). */
export default function CuentaEliminadaPage() {
  return (
    <div className="w-full max-w-sm">
      <div role="status" className="bg-white/5 border border-white/10 rounded-3xl p-8 text-center space-y-3">
        <h1 className="font-display font-bold text-2xl text-white">Tu cuenta se ha eliminado</h1>
        <p className="text-gray-300 text-sm">
          Hemos borrado tu perfil, tu progreso, tu XP, tus retos y tus diplomas. Gracias por haber aprendido con nosotros.
        </p>
        <p className="text-gray-300 text-sm">Si algún día quieres volver, puedes crear una cuenta nueva.</p>
        <Link href="/" className="inline-block mt-4 rounded-xl bg-gold text-ink font-semibold px-6 py-3 text-sm">
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
