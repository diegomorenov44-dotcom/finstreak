"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { NEWSLETTER_TEXTO_VERSION } from "@/lib/newsletter";

export default function NewsletterToggle({ userId, initial }: { userId: string; initial: boolean }) {
  const [activa, setActiva] = useState(initial);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function cambiar() {
    const nuevo = !activa;
    setGuardando(true);
    setError(null);
    const cambios = nuevo
      ? { newsletter_optin: true, newsletter_optin_at: new Date().toISOString(), newsletter_texto_version: NEWSLETTER_TEXTO_VERSION }
      : { newsletter_optin: false };
    const { error: err } = await createClient().from("profiles").update(cambios).eq("id", userId);
    if (err) setError("No se pudo guardar el cambio. Inténtalo más tarde.");
    else setActiva(nuevo);
    setGuardando(false);
  }

  return (
    <section className="rounded-2xl p-4 border shadow-sm mb-8"
      style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <h2 className="font-display font-bold text-base" style={{ color: "var(--text-main)" }}>Newsletter semanal</h2>
          <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
            Los jueves: resumen económico y una píldora para aprender. Puedes darte de baja cuando quieras.{" "}
            <Link href="/privacidad" className="underline text-accent">Privacidad</Link>
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={activa}
          aria-label="Recibir la newsletter semanal"
          disabled={guardando}
          onClick={cambiar}
          className={`relative shrink-0 w-12 h-7 rounded-full transition-colors disabled:opacity-60 ${activa ? "bg-accent-solid" : "bg-gray-400"}`}
        >
          <span className={`absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white transition-transform ${activa ? "translate-x-5" : ""}`} />
        </button>
      </div>
      {error && <p className="text-xs mt-2 text-red-500">{error}</p>}
    </section>
  );
}
