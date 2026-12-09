"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Loader2, MailCheck } from "lucide-react";

export default function RecuperarPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/nueva-contrasena`,
    });

    setLoading(false);
    // Por privacidad no decimos si el email existe: solo fallamos si hay un error de envío o de límite.
    if (error && error.status !== 400 && error.status !== 404) {
      setError(
        error.status === 429
          ? "Has pedido demasiados enlaces. Espera unos minutos y vuelve a intentarlo."
          : "No hemos podido enviar el correo. Inténtalo de nuevo en un momento."
      );
      return;
    }
    setEnviado(true);
  }

  return (
    <div className="w-full max-w-sm">
      <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
        {enviado ? (
          <div className="text-center">
            <MailCheck className="w-10 h-10 text-gold mx-auto mb-4" />
            <h1 className="font-display font-bold text-2xl text-white mb-2">Revisa tu correo</h1>
            <p className="text-gray-400 text-sm">
              Si hay una cuenta con <span className="text-white">{email.trim()}</span>, te hemos enviado un
              enlace para elegir una contraseña nueva. Ábrelo en este mismo navegador. Si no lo ves en unos
              minutos, mira en spam.
            </p>
          </div>
        ) : (
          <>
            <h1 className="font-display font-bold text-2xl text-white text-center mb-2">
              ¿Olvidaste tu contraseña?
            </h1>
            <p className="text-gray-400 text-sm text-center mb-8">
              Escribe tu email y te mandamos un enlace para crear una nueva.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@email.com"
                  required
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-gold transition-colors"
                />
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gold hover:bg-gold-hover disabled:opacity-60 disabled:cursor-not-allowed text-ink font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 mt-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading ? "Enviando..." : "Enviar enlace"}
              </button>
            </form>
          </>
        )}
      </div>

      <p className="text-center text-gray-400 text-sm mt-6">
        <Link href="/login" className="text-gold hover:underline font-medium">
          Volver a iniciar sesión
        </Link>
      </p>
    </div>
  );
}
