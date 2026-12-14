import { headers } from "next/headers";

/** Origen público de la petición (https://app.… en producción, http://localhost:… en local). */
export async function origenPeticion(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "app.arquitecturafinancieralife.es";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
