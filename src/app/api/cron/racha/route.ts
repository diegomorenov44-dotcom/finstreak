import { createClient } from "@supabase/supabase-js";
import webpush from "web-push";
import { debeAvisar, hoyMadrid, rachaEnJuego, textoAviso } from "@/lib/recordatorioRacha";

/**
 * Envío diario del recordatorio de la racha. Lo llama Vercel Cron (vercel.json) con
 * «Authorization: Bearer $CRON_SECRET». Avisa solo a quien hoy (Madrid) no ha tenido actividad,
 * una vez al día como máximo (columna ultimo_envio), y borra los dispositivos que ya no existen.
 * Con ?prueba=1 solo cuenta a quién avisaría, sin enviar nada.
 *
 * Variables (Vercel): CRON_SECRET, SUPABASE_SERVICE_ROLE_KEY, NEXT_PUBLIC_VAPID_PUBLIC_KEY,
 * VAPID_PRIVATE_KEY y VAPID_SUBJECT (mailto: de la marca). Tabla: supabase/recordatorio-racha.sql.
 */
export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Fila = {
  id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  ultimo_envio: string | null;
  profiles: { streak: number | null; last_activity_date: string | null } | null;
};

export async function GET(request: Request) {
  const secreto = process.env.CRON_SECRET;
  if (!secreto || request.headers.get("authorization") !== `Bearer ${secreto}`) {
    return Response.json({ error: "no autorizado" }, { status: 401 });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const publica = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privada = process.env.VAPID_PRIVATE_KEY;
  const sujeto = process.env.VAPID_SUBJECT;
  if (!url || !service || !publica || !privada || !sujeto) {
    return Response.json({ error: "faltan variables de entorno" }, { status: 503 });
  }

  const prueba = new URL(request.url).searchParams.get("prueba") === "1";
  const hoy = hoyMadrid();
  const db = createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } });
  webpush.setVapidDetails(sujeto, publica, privada);

  const { data, error } = await db
    .from("push_suscripciones")
    .select("id, endpoint, p256dh, auth, ultimo_envio, profiles(streak, last_activity_date)")
    .returns<Fila[]>();
  if (error) return Response.json({ error: "no se pudo leer la tabla" }, { status: 500 });

  const pendientes = (data ?? []).filter((f) => f.ultimo_envio !== hoy && debeAvisar(f.profiles?.last_activity_date, hoy));
  const resumen = { hoy, suscripciones: data?.length ?? 0, a_avisar: pendientes.length, enviados: 0, caducados: 0, fallidos: 0, prueba };
  if (prueba) return Response.json(resumen);

  const caducados: string[] = [];
  const enviados: string[] = [];
  for (let i = 0; i < pendientes.length; i += 50) {
    const tanda = pendientes.slice(i, i + 50);
    const res = await Promise.allSettled(
      tanda.map((f) => {
        const racha = f.profiles?.streak ?? 0;
        const texto = textoAviso(racha, rachaEnJuego(f.profiles?.last_activity_date, racha, hoy));
        return webpush.sendNotification(
          { endpoint: f.endpoint, keys: { p256dh: f.p256dh, auth: f.auth } },
          JSON.stringify({ ...texto, url: "/ruta" }),
          { TTL: 4 * 3600, urgency: "normal", topic: "racha" },
        );
      }),
    );
    res.forEach((r, j) => {
      const f = tanda[j];
      if (r.status === "fulfilled") enviados.push(f.id);
      else {
        const codigo = (r.reason as { statusCode?: number })?.statusCode;
        if (codigo === 404 || codigo === 410) caducados.push(f.id);
        else resumen.fallidos++;
      }
    });
  }

  if (enviados.length) await db.from("push_suscripciones").update({ ultimo_envio: hoy }).in("id", enviados);
  if (caducados.length) await db.from("push_suscripciones").delete().in("id", caducados);
  resumen.enviados = enviados.length;
  resumen.caducados = caducados.length;
  return Response.json(resumen);
}
