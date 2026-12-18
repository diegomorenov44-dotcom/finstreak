import { FUENTES, REVALIDAR_SEGUNDOS, type Fuente } from "./fuentes";

export interface Noticia {
  titulo: string;
  url: string;
  /** ISO 8601 o null si la fuente no da fecha legible. */
  fecha: string | null;
  fuenteId: string;
  fuente: string;
  idioma: "es" | "en";
}

export interface ResultadoFuente {
  fuente: Fuente;
  ok: boolean;
}

const ENTIDADES: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", euro: "€",
};

function decodificar(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTIDADES[n.toLowerCase()] ?? m);
}

/** Texto plano de un nodo XML: quita CDATA y etiquetas, decodifica entidades y colapsa espacios. */
function texto(s: string): string {
  const sinCdata = s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  return decodificar(sinCdata.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function campo(item: string, nombre: string): string | null {
  const m = item.match(new RegExp(`<${nombre}(?:\\s[^>]*)?>([\\s\\S]*?)</${nombre}>`, "i"));
  return m ? texto(m[1]) : null;
}

function sinTildes(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/** El INE antepone la fecha al titular: «18 Diciembre 26. Título». Devuelve [fecha ISO, título limpio]. */
function separarFechaIne(t: string): [string | null, string] {
  const m = t.match(/^(\d{1,2})\s+([A-Za-zñÑ]+)\s+(\d{2})\.\s*(.+)$/);
  if (!m) return [null, t];
  const mes = MESES.indexOf(sinTildes(m[2]));
  if (mes < 0) return [null, t];
  const d = new Date(Date.UTC(2000 + Number(m[3]), mes, Number(m[1]), 12));
  return [d.toISOString(), m[4]];
}

function urlSegura(raw: string | null, f: Fuente): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw.replace(/([^:])\/\/+/g, "$1/"));
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (!f.hosts.includes(u.hostname)) return null;
    u.protocol = "https:";
    return u.toString();
  } catch {
    return null;
  }
}

export function parsearRss(xml: string, f: Fuente): Noticia[] {
  const out: Noticia[] = [];
  for (const m of xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)) {
    const item = m[0];
    let titulo = campo(item, "title");
    const url = urlSegura(campo(item, "link"), f);
    if (!titulo || !url) continue;
    let fecha: string | null = null;
    const pub = campo(item, "pubDate");
    if (pub) {
      const d = new Date(pub);
      if (!Number.isNaN(d.getTime())) fecha = d.toISOString();
    }
    if (!fecha && f.id === "ine") {
      const [fi, t] = separarFechaIne(titulo);
      fecha = fi;
      titulo = t;
    }
    // La descripción se lee SOLO para filtrar por tema; nunca se muestra ni se guarda.
    const base = sinTildes(`${titulo} ${campo(item, "description") ?? ""}`);
    if (f.claves.length > 0 && !f.claves.some((c) => base.includes(c))) continue;
    out.push({ titulo, url, fecha, fuenteId: f.id, fuente: f.nombre, idioma: f.idioma });
  }
  return out;
}

async function leerFuente(f: Fuente): Promise<{ noticias: Noticia[]; ok: boolean }> {
  try {
    const res = await fetch(f.url, {
      next: { revalidate: REVALIDAR_SEGUNDOS },
      signal: AbortSignal.timeout(8000),
      headers: { "User-Agent": "FinStreak/1.0 (lector RSS de titulares; arquitectura financiera)", Accept: "application/rss+xml, application/xml, text/xml" },
    });
    if (!res.ok) return { noticias: [], ok: false };
    const xml = await res.text();
    return { noticias: parsearRss(xml, f), ok: true };
  } catch {
    return { noticias: [], ok: false };
  }
}

/** Lee todas las fuentes en paralelo. Si una cae, se muestran las demás. */
export async function cargarNoticias(max = 40): Promise<{ noticias: Noticia[]; fuentes: ResultadoFuente[] }> {
  const resultados = await Promise.all(FUENTES.map((f) => leerFuente(f)));
  const todas = resultados.flatMap((r) => r.noticias);
  // Quita duplicados por URL y ordena por fecha (sin fecha, al final).
  const vistas = new Set<string>();
  const unicas = todas.filter((n) => (vistas.has(n.url) ? false : (vistas.add(n.url), true)));
  unicas.sort((a, b) => (b.fecha ?? "").localeCompare(a.fecha ?? ""));
  return {
    noticias: unicas.slice(0, max),
    fuentes: FUENTES.map((fuente, i) => ({ fuente, ok: resultados[i].ok })),
  };
}
