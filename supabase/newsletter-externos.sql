-- Alta en la newsletter sin cuenta de FinStreak (página pública /newsletter). 2026-12-09.
-- Idempotente. La app solo llama a la RPC alta_newsletter; nadie puede leer la tabla desde la app.
-- El agente de la marca (clave de servicio) pasa las altas a MailerLite y marca sincronizado = true.
-- Las bajas se hacen con el enlace de baja de cada correo de MailerLite.

CREATE TABLE IF NOT EXISTS newsletter_altas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL CHECK (char_length(email) BETWEEN 5 AND 254),
  nombre text CHECK (nombre IS NULL OR char_length(nombre) <= 80),
  texto_version text NOT NULL CHECK (char_length(texto_version) <= 40),
  origen text NOT NULL DEFAULT 'web' CHECK (char_length(origen) <= 40),
  created_at timestamptz NOT NULL DEFAULT now(),
  sincronizado boolean NOT NULL DEFAULT false
);
CREATE UNIQUE INDEX IF NOT EXISTS newsletter_altas_email_idx ON newsletter_altas (lower(email));
ALTER TABLE newsletter_altas ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON newsletter_altas FROM anon, authenticated;

-- Devuelve true si el alta queda registrada (o ya existía). Tope global de 60 altas por hora contra abusos.
CREATE OR REPLACE FUNCTION public.alta_newsletter(p_email text, p_nombre text, p_texto_version text, p_origen text DEFAULT 'web')
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  e text := lower(trim(p_email));
BEGIN
  IF e IS NULL OR e !~ '^[^@\s]+@[^@\s]+\.[a-z]{2,}$' OR char_length(e) > 254 THEN RAISE EXCEPTION 'email no valido'; END IF;
  IF p_texto_version IS NULL OR char_length(p_texto_version) > 40 THEN RAISE EXCEPTION 'falta el consentimiento'; END IF;
  IF (SELECT count(*) FROM newsletter_altas WHERE created_at > now() - interval '1 hour') >= 60 THEN
    RAISE EXCEPTION 'demasiadas altas';
  END IF;
  INSERT INTO newsletter_altas (email, nombre, texto_version, origen)
  VALUES (e, NULLIF(left(trim(coalesce(p_nombre, '')), 80), ''), p_texto_version, left(coalesce(p_origen, 'web'), 40))
  ON CONFLICT (lower(email)) DO NOTHING;
  RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.alta_newsletter(text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.alta_newsletter(text, text, text, text) TO anon, authenticated;
