import { ExternalLink, Wallet } from "lucide-react";
import { cargarNoticias } from "@/lib/noticias/rss";
import { cargarDestacadas } from "@/lib/noticias/destacadas";
import AvisoEducativo from "@/components/AvisoEducativo";
import PestanasExplorar from "@/components/explorar/PestanasExplorar";

export const metadata = { title: "Noticias económicas · FinStreak" };
// Las noticias se cachean en el fetch (2 h, ver lib/noticias/fuentes.ts); la página se renderiza bajo demanda.

const fmt = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Madrid" });
const fecha = (iso: string | null) => (iso ? fmt.format(new Date(iso)) : null);

export default async function NoticiasPage() {
  const [{ noticias, fuentes }, destacadas] = await Promise.all([cargarNoticias(), cargarDestacadas()]);
  const caidas = fuentes.filter((f) => !f.ok).map((f) => f.fuente.nombre);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-5">
      <header className="space-y-3">
        <h1 className="font-display font-bold text-2xl" style={{ color: "var(--text-main)" }}>Noticias económicas</h1>
        <PestanasExplorar actual="noticias" />
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Titulares de fuentes oficiales (Banco de España, INE y BCE) sobre lo que afecta a tu economía del día a día.
          Solo mostramos el titular y la fecha: para leer la noticia completa, abre el enlace a la fuente.
        </p>
      </header>

      <AvisoEducativo compacto />

      {destacadas.length > 0 && (
        <section aria-labelledby="bolsillo" className="space-y-3">
          <h2 id="bolsillo" className="flex items-center gap-2 font-display font-bold text-lg" style={{ color: "var(--text-main)" }}>
            <Wallet className="w-5 h-5 text-accent" aria-hidden="true" /> Qué significa para tu bolsillo
          </h2>
          {destacadas.map((d) => (
            <article key={d.url + d.fecha} className="rounded-2xl p-4 border-2" style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-mid)" }}>
              {d.ejemplo && (
                <span className="inline-block mb-2 px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase tracking-wider bg-gold text-ink">Ejemplo</span>
              )}
              <p className="font-mono text-[11px] uppercase tracking-wide mb-1" style={{ color: "var(--text-muted)" }}>
                {d.fuente} · <time dateTime={d.fecha}>{fecha(`${d.fecha}T12:00:00Z`)}</time>
              </p>
              <h3 className="font-semibold mb-2" style={{ color: "var(--text-main)" }}>{d.titulo}</h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>{d.bolsillo}</p>
              <a href={d.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 mt-3 text-sm font-semibold text-accent underline">
                Ver la fuente oficial <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </article>
          ))}
        </section>
      )}

      <section aria-labelledby="ultimas" className="space-y-2">
        <h2 id="ultimas" className="font-display font-bold text-lg" style={{ color: "var(--text-main)" }}>Últimos titulares</h2>
        {caidas.length > 0 && (
          <p role="status" className="text-xs rounded-lg p-2" style={{ backgroundColor: "var(--subtle-bg)", color: "var(--text-muted)" }}>
            Ahora mismo no podemos cargar: {caidas.join(", ")}. Se mostrarán cuando vuelvan a responder.
          </p>
        )}
        {noticias.length === 0 ? (
          <p className="text-sm py-6" style={{ color: "var(--text-muted)" }}>
            No hay titulares disponibles ahora mismo. Vuelve a intentarlo más tarde.
          </p>
        ) : (
          <ul className="space-y-2">
            {noticias.map((n) => (
              <li key={n.url}>
                <a
                  href={n.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-xl p-3 border transition-colors hover:border-[color:var(--accent-text)]"
                  style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-mid)" }}
                >
                  <p className="font-mono text-[11px] uppercase tracking-wide mb-1" style={{ color: "var(--text-muted)" }}>
                    {n.fuente}
                    {n.fecha && <> · <time dateTime={n.fecha}>{fecha(n.fecha)}</time></>}
                    {n.idioma === "en" && <> · en inglés</>}
                  </p>
                  <span className="flex items-start justify-between gap-2">
                    <span className="font-medium" style={{ color: "var(--text-main)" }} lang={n.idioma}>{n.titulo}</span>
                    <ExternalLink className="w-4 h-4 shrink-0 mt-1 text-accent" aria-label="Se abre en una pestaña nueva" role="img" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
