import type { Metadata } from "next";
import FormNewsletter from "./FormNewsletter";

export const metadata: Metadata = {
  title: "Newsletter de los jueves · Arquitectura Financiera",
  description: "Cada jueves, la noticia económica de la semana explicada fácil y una píldora para aprender. Gratis.",
};

/** Página pública (sin cuenta) para apuntarse a la newsletter: es el enlace de la bio de Instagram. */
export default function NewsletterPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <p className="text-xs font-semibold uppercase mb-2 text-accent">Newsletter gratuita</p>
      <h1 className="font-display font-bold text-3xl mb-3" style={{ color: "var(--text-main)" }}>Tu dinero, explicado cada jueves</h1>
      <p className="mb-6" style={{ color: "var(--text-secondary)" }}>
        Un correo corto a la semana: lo que ha pasado en la economía y cómo te afecta, y una píldora para aprender algo útil
        (nómina, ahorro, impuestos, inversión). Sin tecnicismos y sin venderte nada.
      </p>
      <FormNewsletter />
      <p className="mt-8 text-sm" style={{ color: "var(--text-muted)" }}>
        ¿Quieres aprender paso a paso? El curso «Finanzas para Empezar» es gratis en FinStreak:{" "}
        <a href="/register" className="underline text-accent">crear cuenta</a>.
      </p>
    </div>
  );
}
