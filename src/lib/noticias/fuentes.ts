/**
 * Fuentes de noticias (2026-12-18). SOLO organismos oficiales: se muestra titular + fecha + enlace,
 * nunca el texto. Los medios privados NO están incluidos a propósito (decisión pendiente de Diego,
 * ver runbook app-finstreak.md). Añadir una fuente = una entrada aquí, con sus dominios permitidos.
 */
export interface Fuente {
  id: string;
  nombre: string;
  /** RSS. */
  url: string;
  /** Idioma de los titulares (se avisa en la tarjeta si no es «es»). */
  idioma: "es" | "en";
  /** Dominios a los que se permite enlazar desde esta fuente (evita enlaces ajenos en el feed). */
  hosts: string[];
  /** Palabras clave (minúsculas, sin tildes) de economía doméstica: el titular debe contener alguna. */
  claves: string[];
}

const CLAVES_ES = [
  "hipoteca", "euribor", "tipo de interes", "tipos de interes", "inflacion", "ipc", "precios", "salari", "empleo",
  "paro", "ocupacion", "vivienda", "alquiler", "deuda", "ahorro", "credito", "prestamo", "consumo", "consumidor",
  "pension", "pib", "renta", "hogares", "familias", "cuentas", "bancos", "depositos", "pagos", "tarjeta", "estafa",
  "fraude", "criptoactivos", "cripto", "inversion", "jovenes", "coste laboral", "costes laborales", "euro",
  "economia", "financier", "morosidad", "combustible", "electricidad", "energia", "turismo",
];

const CLAVES_EN = [
  "interest rate", "rates", "inflation", "wage", "wages", "euro", "monetary", "banknote", "payment", "digital euro",
  "consumer", "household", "lending", "credit", "mortgage", "price",
];

export const FUENTES: Fuente[] = [
  {
    id: "bde",
    nombre: "Banco de España",
    url: "https://www.bde.es/wbe/es/inicio/rss/rss-noticias/",
    idioma: "es",
    hosts: ["www.bde.es"],
    claves: CLAVES_ES,
  },
  {
    id: "bde-blog",
    nombre: "Banco de España · Blog",
    url: "https://www.bde.es/wbe/es/inicio/rss/rss-blog/",
    idioma: "es",
    hosts: ["www.bde.es"],
    // El blog es divulgativo: se admite todo (lista vacía = sin filtro).
    claves: [],
  },
  {
    id: "ine",
    nombre: "INE",
    url: "https://ine.es/dyngs/Prensa/es/rssNovedades.xml",
    idioma: "es",
    hosts: ["www.ine.es", "ine.es"],
    claves: CLAVES_ES,
  },
  {
    id: "bce",
    nombre: "Banco Central Europeo",
    url: "https://www.ecb.europa.eu/rss/press.xml",
    idioma: "en",
    hosts: ["www.ecb.europa.eu"],
    claves: CLAVES_EN,
  },
];

/** Horas entre revalidaciones (decisión: 2 h; el rango pedido era 1-3 h). */
export const REVALIDAR_SEGUNDOS = 2 * 60 * 60;
