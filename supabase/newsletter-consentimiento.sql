-- Consentimiento de newsletter (RGPD/LSSI). NO aplicado: lo ejecuta Diego en Supabase -> SQL Editor.
-- Requiere haber aplicado antes seguridad-xp.sql (limita las columnas que el cliente puede tocar).
-- El registro y el perfil funcionan aunque este SQL aún no esté aplicado (el opt-in queda en los metadatos del signUp).

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS newsletter_optin boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS newsletter_optin_at timestamptz,
  ADD COLUMN IF NOT EXISTS newsletter_texto_version text,
  ADD COLUMN IF NOT EXISTS newsletter_sincronizado boolean NOT NULL DEFAULT false;

-- El cliente puede tocar el opt-in, su fecha y la versión del texto aceptado.
-- newsletter_sincronizado NO se concede: solo la toca el servidor (sincronización con MailerLite).
GRANT INSERT (newsletter_optin, newsletter_optin_at, newsletter_texto_version) ON profiles TO authenticated;
GRANT UPDATE (newsletter_optin, newsletter_optin_at, newsletter_texto_version) ON profiles TO authenticated;

-- Cada alta o baja deja el perfil pendiente de sincronizar.
CREATE OR REPLACE FUNCTION public.newsletter_marcar_pendiente()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.newsletter_optin IS DISTINCT FROM OLD.newsletter_optin THEN
    NEW.newsletter_sincronizado := false;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS profiles_newsletter_pendiente ON profiles;
CREATE TRIGGER profiles_newsletter_pendiente
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION public.newsletter_marcar_pendiente();

-- handle_new_user: igual que en fix-profile-trigger.sql, más el opt-in de options.data.newsletter_optin.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_optin boolean := COALESCE(NEW.raw_user_meta_data->>'newsletter_optin', '') = 'true';
BEGIN
  INSERT INTO public.profiles (
    id, username, full_name, xp, streak,
    newsletter_optin, newsletter_optin_at, newsletter_texto_version
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    0,
    0,
    v_optin,
    CASE WHEN v_optin THEN now() END,
    CASE WHEN v_optin THEN left(NEW.raw_user_meta_data->>'newsletter_texto_version', 40) END
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Usuarios que se registraron antes de aplicar este SQL con opt-in en los metadatos:
-- recupera su consentimiento (la fecha es la de alta de la cuenta).
UPDATE public.profiles p
SET newsletter_optin = true,
    newsletter_optin_at = u.created_at,
    newsletter_texto_version = left(u.raw_user_meta_data->>'newsletter_texto_version', 40)
FROM auth.users u
WHERE u.id = p.id
  AND u.raw_user_meta_data->>'newsletter_optin' = 'true'
  AND p.newsletter_optin = false
  AND p.newsletter_optin_at IS NULL;
