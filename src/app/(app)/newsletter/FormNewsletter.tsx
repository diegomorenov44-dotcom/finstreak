"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { NEWSLETTER_TEXTO, NEWSLETTER_TEXTO_VERSION } from "@/lib/newsletter";

export default function FormNewsletter() {
  const [email, setEmail] = useState("");
  const [nombre, setNombre] = useState("");
  const [web, setWeb] = useState(""); // campo trampa para bots: las personas no lo ven
  const [acepto, setAcepto] = useState(false);
  const [estado, setEstado] = useState<"idle" | "enviando" | "ok" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (web) return setEstado("ok");
    if (!acepto) return setError("Marca la casilla para darnos tu consentimiento.");
    setEstado("enviando");
    setError(null);
    const { error: err } = await createClient().rpc("alta_newsletter", {
      p_email: email, p_nombre: nombre, p_texto_version: NEWSLETTER_TEXTO_VERSION, p_origen: "web",
    });
    if (err) {
      setEstado("error");
      setError(err.message.includes("email") ? "Ese correo no parece válido." : "No se ha podido completar el alta. Inténtalo en un rato.");
      return;
    }
    setEstado("ok");
  }

  if (estado === "ok") {
    return (
      <div className="rounded-2xl border p-5" style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--accent-text)" }}>
        <p className="font-bold mb-1" style={{ color: "var(--text-main)" }}>¡Hecho! Ya estás dentro.</p>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Te llegará el próximo jueves por la mañana. Si no lo ves, mira en promociones o spam.</p>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="space-y-3">
      <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Tu correo" autoComplete="email"
        className="w-full rounded-xl border-2 px-4 py-3" style={{ borderColor: "var(--border-light)", backgroundColor: "var(--card-bg)", color: "var(--text-main)" }} />
      <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Tu nombre (opcional)" autoComplete="given-name" maxLength={80}
        className="w-full rounded-xl border-2 px-4 py-3" style={{ borderColor: "var(--border-light)", backgroundColor: "var(--card-bg)", color: "var(--text-main)" }} />
      <input type="text" value={web} onChange={(e) => setWeb(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true"
        className="hidden" name="web" />
      <label className="flex items-start gap-2 text-sm cursor-pointer" style={{ color: "var(--text-secondary)" }}>
        <input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} className="mt-1 w-4 h-4 accent-accent" />
        <span>{NEWSLETTER_TEXTO} <Link href="/privacidad" className="underline text-accent">Privacidad</Link>.</span>
      </label>
      {error && <p className="text-sm text-red-500">{error}</p>}
      <button type="submit" disabled={estado === "enviando"}
        className="w-full bg-accent-solid hover:bg-accent-hover disabled:opacity-50 text-white font-bold py-3.5 rounded-xl">
        {estado === "enviando" ? "Apuntándote..." : "Quiero recibirla"}
      </button>
      <p className="text-xs" style={{ color: "var(--text-muted)" }}>Gratis. Te das de baja con un clic desde cualquier correo.</p>
    </form>
  );
}
