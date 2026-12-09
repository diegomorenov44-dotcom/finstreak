"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { NEWSLETTER_TEXTO, NEWSLETTER_TEXTO_VERSION } from "@/lib/newsletter";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [edadOk, setEdadOk] = useState(false);
  const [newsletter, setNewsletter] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!edadOk) {
      setError("Debes confirmar que tienes 14 años o más.");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      setLoading(false);
      return;
    }

    const supabase = createClient();

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          username,
          // Si la columna aún no existe en profiles, el opt-in queda solo en estos metadatos.
          ...(newsletter ? { newsletter_optin: "true", newsletter_texto_version: NEWSLETTER_TEXTO_VERSION } : {}),
        },
      },
    });

    if (signUpError) {
      setError("Error al registrarse. Puede que el email ya esté en uso.");
      setLoading(false);
      return;
    }

    if (data.user) {
      await supabase.from("profiles").insert({
        id: data.user.id,
        username,
        full_name: fullName,
      });
    }

    router.push("/bienvenida");
    router.refresh();
  }

  return (
    <div className="w-full max-w-sm">
      <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
        <h1 className="font-display font-bold text-2xl text-white text-center mb-2">
          Empieza tu racha
        </h1>
        <p className="text-gray-400 text-sm text-center mb-8">
          Crea tu cuenta gratis en menos de 1 minuto
        </p>

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Nombre o apodo
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Tu nombre o un apodo (lo verán tus amigos)"
              required
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-gold transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Nombre de usuario
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ""))}
              placeholder="finstreak_user"
              required
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-gold transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@email.com"
              required
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-gold transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Contraseña
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                required
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 pr-12 text-white placeholder-gray-500 focus:outline-none focus:border-gold transition-colors"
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

          <label className="flex items-start gap-2 text-xs text-gray-400 cursor-pointer">
            <input type="checkbox" checked={edadOk} onChange={(e) => setEdadOk(e.target.checked)} className="mt-0.5 w-4 h-4 accent-accent" />
            <span>
              Tengo 14 años o más y acepto el uso de mis datos descrito en la{" "}
              <Link href="/privacidad" target="_blank" className="text-gold underline">política de privacidad</Link>.
              No compartas datos sensibles.
            </span>
          </label>

          <div>
            <label className="flex items-start gap-2 text-xs text-gray-400 cursor-pointer">
              <input type="checkbox" checked={newsletter} onChange={(e) => setNewsletter(e.target.checked)} className="mt-0.5 w-4 h-4 accent-accent" />
              <span>{NEWSLETTER_TEXTO}</span>
            </label>
            <p className="text-xs text-gray-500 mt-1.5 ml-6">
              Más información en la{" "}
              <Link href="/privacidad" target="_blank" className="text-gold underline">política de privacidad</Link>.
            </p>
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
            {loading ? "Creando cuenta..." : "Crear cuenta gratis"}
          </button>
        </form>
      </div>

      <p className="text-center text-gray-400 text-sm mt-6">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="text-gold hover:underline font-medium">
          Iniciar sesión
        </Link>
      </p>
    </div>
  );
}
