import Link from "next/link";
import { NEWSLETTER_SUSCRIPCION } from "@/lib/newsletter";

/** Tarjeta de la newsletter: la suscripción se hace en Substack, con su propio formulario de consentimiento. */
export default function NewsletterToggle() {
  return (
    <section className="rounded-2xl p-4 border shadow-sm mb-8"
      style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
      <div className="flex items-center gap-4">
        <div className="flex-1">
          <h2 className="font-display font-bold text-base" style={{ color: "var(--text-main)" }}>Newsletter semanal</h2>
          <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
            Los jueves: resumen económico y una píldora para aprender. Gratis, y te das de baja cuando quieras.{" "}
            <Link href="/privacidad" className="underline text-accent">Privacidad</Link>
          </p>
        </div>
        <a
          href={NEWSLETTER_SUSCRIPCION}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-xl bg-accent-solid px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        >
          Suscribirme
        </a>
      </div>
    </section>
  );
}
