"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Eye, EyeOff, Loader2 } from "lucide-react";

type Estado = "comprobando" | "listo" | "invalido";

export default function NuevaContrasenaPage() {
  const router = useRouter();
  const [estado, setEstado] = useState<Estado>("comprobando");
  const [password, setPassword] = useState("");
  const [repetir, setRepetir] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    // El cliente canjea solo el ?code= del enlace del correo; getSession espera a que termine.
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (session && (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN")) setEstado("listo");
    });
    supabase.auth.getSession().then(({ data }) => {
      setEstado((e) => (e === "listo" ? e : data.session ? "listo" : "invalido"));
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (password !== repetir) {
      setError("Las dos contraseñas no coinciden.");
      return;
    }
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setError(
        error.code === "same_password"
          ? "La contraseña nueva tiene que ser distinta de la anterior."
          : "No hemos podido cambiar la contraseña. Pide un enlace nuevo e inténtalo otra vez."
      );
      setLoading(false);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  const inputClass =
    "w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 pr-12 text-white placeholder-gray-500 focus:outline-none focus:border-gold transition-colors";

  return (
    <div className="w-full max-w-sm">
      <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
        {estado === "comprobando" && (
          <div className="flex justify-center py-8">
            <Loader2 className="w-6 h-6 text-gold animate-spin" />
          </div>
        )}

        {estado === "invalido" && (
          <div className="text-center">
            <h1 className="font-display font-bold text-2xl text-white mb-2">Enlace caducado</h1>
            <p className="text-gray-400 text-sm mb-6">
              Este enlace ya no sirve: puede que haya caducado, que ya lo usaras o que lo hayas abierto en
              otro navegador. Pide uno nuevo y ábrelo en el mismo navegador.
            </p>
            <Link
              href="/recuperar"
              className="inline-block bg-gold hover:bg-gold-hover text-ink font-bold py-3 px-6 rounded-xl transition-colors"
            >
              Pedir otro enlace
            </Link>
          </div>
        )}

        {estado === "listo" && (
          <>
            <h1 className="font-display font-bold text-2xl text-white text-center mb-2">Nueva contraseña</h1>
            <p className="text-gray-400 text-sm text-center mb-8">Elige una contraseña que recuerdes.</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Contraseña nueva</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    autoComplete="new-password"
                    required
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Repítela</label>
                <input
                  type={showPassword ? "text" : "password"}
                  value={repetir}
                  onChange={(e) => setRepetir(e.target.value)}
                  autoComplete="new-password"
                  required
                  className={inputClass}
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
                {loading ? "Guardando..." : "Guardar y entrar"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
