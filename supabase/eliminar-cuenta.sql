-- Eliminación de cuenta (exigida por Google Play). NO aplicado: lo ejecuta Diego en Supabase -> SQL Editor.
-- Se puede aplicar en cualquier momento: si una tabla aún no existe en el remoto, se salta.
-- El cliente llama a supabase.rpc("eliminar_mi_cuenta") y después cierra sesión.
--
-- Borra TODO lo del usuario que llama (auth.uid()):
--   progreso del curso, respuestas, repasos, actividad diaria, intentos de examen,
--   retos y hábitos, amistades (en los dos sentidos), alta de newsletter sin cuenta con su email,
--   su perfil (XP, racha, nombre) y por último su usuario de auth.users.
-- Los diplomas no se guardan en la base de datos (van firmados en el enlace): dejan de poder
-- generarse porque ya no hay progreso; los enlaces ya compartidos seguirían validando la firma.
-- MailerLite: si el usuario estaba suscrito, hay que darlo de baja allí aparte (no lo hace este SQL).

CREATE OR REPLACE FUNCTION public.eliminar_mi_cuenta()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  correo text;
  t text;
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'sin sesión';
  END IF;

  SELECT email INTO correo FROM auth.users WHERE id = uid;

  -- Tablas con columna user_id (las que no existan todavía se saltan).
  FOREACH t IN ARRAY ARRAY[
    'ejercicio_respuestas',
    'repaso_programado',
    'daily_activity',
    'lesson_repeticiones',
    'examen_intentos',
    'lesson_progress',
    'habit_logs',
    'user_challenges'
  ] LOOP
    IF to_regclass('public.' || t) IS NOT NULL THEN
      EXECUTE format('DELETE FROM public.%I WHERE user_id = $1', t) USING uid;
    END IF;
  END LOOP;

  IF to_regclass('public.friendships') IS NOT NULL THEN
    DELETE FROM public.friendships WHERE user_id = uid OR friend_id = uid;
  END IF;

  IF correo IS NOT NULL AND to_regclass('public.newsletter_altas') IS NOT NULL THEN
    DELETE FROM public.newsletter_altas WHERE lower(email) = lower(correo);
  END IF;

  DELETE FROM public.profiles WHERE id = uid;

  -- Al final, el usuario de autenticación (sus sesiones e identidades caen en cascada).
  DELETE FROM auth.users WHERE id = uid;
END;
$$;

REVOKE ALL ON FUNCTION public.eliminar_mi_cuenta() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.eliminar_mi_cuenta() FROM anon;
GRANT EXECUTE ON FUNCTION public.eliminar_mi_cuenta() TO authenticated;
