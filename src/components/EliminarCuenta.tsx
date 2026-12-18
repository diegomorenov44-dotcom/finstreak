"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const PALABRA = "ELIMINAR";

/** Sección «Eliminar mi cuenta» del perfil. Llama a la RPC eliminar_mi_cuenta (supabase/eliminar-cuenta.sql). */
export default function EliminarCuenta() {
  const router = useRouter();
  const idCampo = useId();
  const idAyuda = useId();
  const [texto, setTexto] = useState("");
  const [borrando, setBorrando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const confirmado = texto.trim() === PALABRA;

  async function eliminar(e: React.FormEvent) {
    e.preventDefault();
    if (!confirmado || borrando) return;
    setBorrando(true);
    setError(null);
    const supabase = createClient();
    // Fotos del muro de logros: Storage no se puede vaciar desde SQL, se borran aquí antes.
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: fotos } = await supabase.storage.from("logros").list(user.id, { limit: 1000 });
      if (fotos?.length) await supabase.storage.from("logros").remove(fotos.map((f) => `${user.id}/${f.name}`));
    }
    const { error: err } = await supabase.rpc("eliminar_mi_cuenta");
    if (err) {
      setError("No se pudo eliminar la cuenta. Inténtalo más tarde o escríbenos (ver /eliminar-cuenta).");
      setBorrando(false);
      return;
    }
    // El usuario ya no existe: se limpian las cookies de sesión en local.
    await supabase.auth.signOut({ scope: "local" });
    router.replace("/cuenta-eliminada");
    router.refresh();
  }

  return (
    <section aria-labelledby="titulo-eliminar" className="rounded-2xl p-4 border-2 border-red-700/40 mt-10"
      style={{ backgroundColor: "var(--card-bg)" }}>
      <h2 id="titulo-eliminar" className="font-display font-bold text-base" style={{ color: "var(--text-main)" }}>
        Eliminar mi cuenta
      </h2>
      <p className="text-sm mt-2" style={{ color: "var(--text-secondary)" }}>
        Se borrarán para siempre tu perfil (nombre, usuario y email), tu progreso del curso, tu XP y tu racha,
        tus retos y hábitos, tus amistades y tus diplomas (no podrás volver a generarlos).
      </p>
      <p className="text-sm mt-2 font-semibold" style={{ color: "var(--text-main)" }}>
        Esta acción no se puede deshacer.
      </p>
      <form onSubmit={eliminar} className="mt-4 space-y-3">
        <label htmlFor={idCampo} className="block text-sm" style={{ color: "var(--text-secondary)" }}>
          Para confirmar, escribe <strong style={{ color: "var(--text-main)" }}>{PALABRA}</strong>
        </label>
        <input
          id={idCampo}
          type="text"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-describedby={idAyuda}
          className="w-full rounded-xl border px-3 py-2 text-sm bg-transparent"
          style={{ borderColor: "var(--border-light)", color: "var(--text-main)" }}
        />
        <p id={idAyuda} className="text-xs" style={{ color: "var(--text-muted)" }}>
          El botón se activa cuando el texto coincide.
        </p>
        <button
          type="submit"
          disabled={!confirmado || borrando}
          aria-disabled={!confirmado || borrando}
          className="w-full rounded-xl bg-red-700 hover:bg-red-800 text-white font-semibold py-3 text-sm
            focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700
            disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {borrando ? "Eliminando…" : "Eliminar mi cuenta para siempre"}
        </button>
        {error && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{error}</p>}
      </form>
    </section>
  );
}
