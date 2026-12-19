// Digital Asset Links para la app de Android (TWA de Google Play).
// Sin variables de entorno devuelve [] (no enlaza nada). Para activarlo en Vercel:
//   ANDROID_PACKAGE   = nombre del paquete (p. ej. es.arquitecturafinanciera.app)
//   ANDROID_SHA256    = huellas SHA-256 separadas por comas (la de Play App Signing y, si se quiere, la de la clave de subida)
export const dynamic = "force-dynamic";

export function GET() {
  const paquete = process.env.ANDROID_PACKAGE?.trim();
  const huellas = (process.env.ANDROID_SHA256 ?? "")
    .split(",")
    .map((h) => h.trim().toUpperCase())
    .filter((h) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(h));

  const cuerpo =
    paquete && huellas.length
      ? [
          {
            relation: ["delegate_permission/common.handle_all_urls"],
            target: { namespace: "android_app", package_name: paquete, sha256_cert_fingerprints: huellas },
          },
        ]
      : [];

  return Response.json(cuerpo, { headers: { "Cache-Control": "public, max-age=300" } });
}
