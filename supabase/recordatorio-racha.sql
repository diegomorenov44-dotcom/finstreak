-- =============================================
-- FINSTREAK — Recordatorio diario de la racha (notificaciones push)
-- NO APLICADO. Requiere el OK de Diego antes de ejecutarlo en Supabase > SQL Editor.
-- La app funciona sin este SQL: sin él (y sin las claves VAPID en Vercel) solo se ofrece
-- el recordatorio por calendario.
--
-- Guarda una fila por dispositivo suscrito (el «endpoint» del servicio push del navegador).
-- No guarda nada más que lo necesario para enviar el aviso. Se borra sola al borrar la cuenta
-- (ON DELETE CASCADE desde profiles) y cuando el servicio push dice que ya no existe (410).
-- =============================================

CREATE TABLE IF NOT EXISTS push_suscripciones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  creada TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ultimo_envio DATE
);

CREATE INDEX IF NOT EXISTS push_suscripciones_user_idx ON push_suscripciones(user_id);

-- RLS: cada usuario solo ve sus dispositivos. Escribir solo por las funciones de abajo.
ALTER TABLE push_suscripciones ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Ver mis suscripciones push" ON push_suscripciones;
CREATE POLICY "Ver mis suscripciones push"
  ON push_suscripciones FOR SELECT
  USING (auth.uid() = user_id);

-- Alta (o cambio de dueño si en ese móvil inicia sesión otra persona).
CREATE OR REPLACE FUNCTION public.guardar_suscripcion_push(p_endpoint text, p_p256dh text, p_auth text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'sin sesión';
  END IF;
  IF p_endpoint IS NULL OR p_endpoint !~ '^https://' OR length(p_endpoint) > 1000
     OR length(coalesce(p_p256dh, '')) NOT BETWEEN 20 AND 200
     OR length(coalesce(p_auth, '')) NOT BETWEEN 8 AND 100 THEN
    RAISE EXCEPTION 'suscripción no válida';
  END IF;
  INSERT INTO push_suscripciones (user_id, endpoint, p256dh, auth)
  VALUES (auth.uid(), p_endpoint, p_p256dh, p_auth)
  ON CONFLICT (endpoint) DO UPDATE
    SET user_id = EXCLUDED.user_id, p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth, creada = NOW();
  -- Máximo 5 dispositivos por usuario: se quedan los más recientes.
  DELETE FROM push_suscripciones
  WHERE user_id = auth.uid()
    AND id NOT IN (SELECT id FROM push_suscripciones WHERE user_id = auth.uid() ORDER BY creada DESC LIMIT 5);
END;
$$;

-- Baja de un dispositivo (solo si es del usuario que llama).
CREATE OR REPLACE FUNCTION public.borrar_suscripcion_push(p_endpoint text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM push_suscripciones WHERE endpoint = p_endpoint AND user_id = auth.uid();
$$;

REVOKE ALL ON FUNCTION public.guardar_suscripcion_push(text, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.borrar_suscripcion_push(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.guardar_suscripcion_push(text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.borrar_suscripcion_push(text) TO authenticated;

-- El envío diario (/api/cron/racha en Vercel) lee esta tabla con la clave service_role,
-- que se salta la RLS. Esa clave solo vive en las variables de entorno de Vercel.
