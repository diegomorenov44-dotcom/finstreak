-- Aprendizaje v2: repaso espaciado, meta diaria, protector de racha y XP por dominio.
-- NO aplicado: lo pega Diego en Supabase -> SQL Editor. Es idempotente (se puede ejecutar varias veces).
-- ORDEN: schema.sql -> lesson-progress.sql -> seguridad-xp.sql -> newsletter-consentimiento.sql -> ESTE ARCHIVO.
-- Redefine _dar_xp y completar_leccion (mismas firmas que en seguridad-xp.sql).
-- La app funciona sin este SQL: sin él no hay repaso programado, meta diaria ni protector, y repetir lección da 0 XP.
-- Sin vidas ni energía: el fallo solo programa un repaso.

-- 1. Columnas de perfil ------------------------------------------------------------------------
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS daily_goal smallint NOT NULL DEFAULT 1 CHECK (daily_goal BETWEEN 1 AND 3),
  ADD COLUMN IF NOT EXISTS proteccion_disponible boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS proteccion_semana date;
-- El cliente solo cambia su meta; el protector lo gestiona el servidor.
GRANT UPDATE (daily_goal) ON profiles TO authenticated;

-- 2. Tablas -----------------------------------------------------------------------------------
-- Registro de cada respuesta (primer intento de cada ejercicio en la sesión). Solo escribe el servidor.
CREATE TABLE IF NOT EXISTS ejercicio_respuestas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id text NOT NULL CHECK (char_length(lesson_id) BETWEEN 1 AND 40),
  ejercicio_idx smallint NOT NULL CHECK (ejercicio_idx >= 0),
  acierto boolean NOT NULL,
  origen text NOT NULL CHECK (origen IN ('leccion', 'repaso')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS ejercicio_respuestas_user_idx ON ejercicio_respuestas (user_id, created_at DESC);

-- Repetición espaciada: etapa 0..3 = intervalos 1, 3, 7 y 21 días.
CREATE TABLE IF NOT EXISTS repaso_programado (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id text NOT NULL CHECK (char_length(lesson_id) BETWEEN 1 AND 40),
  ejercicio_idx smallint NOT NULL CHECK (ejercicio_idx >= 0),
  etapa smallint NOT NULL DEFAULT 0 CHECK (etapa BETWEEN 0 AND 3),
  proximo date NOT NULL,
  fallos integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, lesson_id, ejercicio_idx)
);
CREATE INDEX IF NOT EXISTS repaso_programado_vence_idx ON repaso_programado (user_id, proximo);

-- Actividad por día (fecha de Madrid): lecciones para la meta y XP de repaso para el tope diario.
CREATE TABLE IF NOT EXISTS daily_activity (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  day date NOT NULL,
  lessons integer NOT NULL DEFAULT 0,
  xp_repaso integer NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);

-- Una repetición de lección da XP reducido solo la primera vez de cada día por lección.
CREATE TABLE IF NOT EXISTS lesson_repeticiones (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id text NOT NULL,
  day date NOT NULL,
  PRIMARY KEY (user_id, lesson_id, day)
);

ALTER TABLE ejercicio_respuestas ENABLE ROW LEVEL SECURITY;
ALTER TABLE repaso_programado ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_repeticiones ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Ver mis respuestas" ON ejercicio_respuestas;
CREATE POLICY "Ver mis respuestas" ON ejercicio_respuestas FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Ver mi repaso" ON repaso_programado;
CREATE POLICY "Ver mi repaso" ON repaso_programado FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Ver mi actividad" ON daily_activity;
CREATE POLICY "Ver mi actividad" ON daily_activity FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Ver mis repeticiones" ON lesson_repeticiones;
CREATE POLICY "Ver mis repeticiones" ON lesson_repeticiones FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- Los clientes solo leen: escriben las funciones SECURITY DEFINER.
REVOKE INSERT, UPDATE, DELETE ON ejercicio_respuestas, repaso_programado, daily_activity, lesson_repeticiones FROM authenticated, anon;

-- 3. XP y racha con protector --------------------------------------------------------------------
-- Racha por actividad (fecha de Madrid). Si falta exactamente un día y hay protector, se consume y la racha sigue.
-- El protector se recarga solo: 1 por semana (lunes), sin acumular.
CREATE OR REPLACE FUNCTION public._dar_xp(p_user uuid, p_xp integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  hoy date := (now() AT TIME ZONE 'Europe/Madrid')::date;
  lunes date := date_trunc('week', (now() AT TIME ZONE 'Europe/Madrid'))::date;
  p profiles%ROWTYPE;
  disp boolean;
  nueva integer;
BEGIN
  SELECT * INTO p FROM profiles WHERE id = p_user FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'perfil no encontrado'; END IF;
  disp := COALESCE(p.proteccion_disponible, true);
  IF p.proteccion_semana IS NULL OR p.proteccion_semana < lunes THEN disp := true; END IF;

  IF p.last_activity_date = hoy THEN
    nueva := COALESCE(p.streak, 0);
  ELSIF p.last_activity_date = hoy - 1 THEN
    nueva := COALESCE(p.streak, 0) + 1;
  ELSIF p.last_activity_date = hoy - 2 AND disp AND COALESCE(p.streak, 0) > 0 THEN
    nueva := COALESCE(p.streak, 0) + 1;
    disp := false;
  ELSE
    nueva := 1;
  END IF;

  UPDATE profiles SET
    xp = COALESCE(p.xp, 0) + p_xp,
    streak = nueva,
    last_activity_date = hoy,
    proteccion_disponible = disp,
    proteccion_semana = lunes
  WHERE id = p_user;
END $$;
REVOKE ALL ON FUNCTION public._dar_xp(uuid, integer) FROM PUBLIC, anon, authenticated;

-- Lección: primera vez, XP completo. Repetición: 20 % (redondeado) solo la primera vez de cada día por lección.
-- Devuelve los XP concedidos. Mantiene la firma y el anti-trampas de seguridad-xp.sql.
CREATE OR REPLACE FUNCTION public.completar_leccion(p_lesson_id text, p_aciertos integer DEFAULT 0)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  uid uuid := auth.uid();
  hoy date := (now() AT TIME ZONE 'Europe/Madrid')::date;
  v_xp integer;
  dar integer;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'no autenticado'; END IF;
  SELECT xp INTO v_xp FROM lesson_catalog WHERE id = p_lesson_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'leccion inexistente'; END IF;
  INSERT INTO lesson_progress (user_id, lesson_id, score, xp_earned)
  VALUES (uid, p_lesson_id, GREATEST(0, LEAST(COALESCE(p_aciertos, 0), 1000)), v_xp)
  ON CONFLICT (user_id, lesson_id) DO NOTHING;
  IF FOUND THEN
    dar := v_xp;
  ELSE
    INSERT INTO lesson_repeticiones (user_id, lesson_id, day) VALUES (uid, p_lesson_id, hoy)
    ON CONFLICT DO NOTHING;
    IF NOT FOUND THEN RETURN 0; END IF;
    dar := round(v_xp * 0.2);
  END IF;
  INSERT INTO daily_activity (user_id, day, lessons) VALUES (uid, hoy, 1)
  ON CONFLICT (user_id, day) DO UPDATE SET lessons = daily_activity.lessons + 1;
  PERFORM _dar_xp(uid, dar);
  RETURN dar;
END $$;
REVOKE ALL ON FUNCTION public.completar_leccion(text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.completar_leccion(text, integer) TO authenticated;

-- 4. Respuestas y repaso espaciado ----------------------------------------------------------------
-- p_origen: 'leccion' o 'repaso'. p_items: [{"l":"id-leccion","i":3,"ok":true}, ...] (máx. 40).
-- Fallo (en lección o repaso): vuelve a la etapa 0 (1 día). Acierto en repaso vencido: sube de etapa
-- (1 -> 3 -> 7 -> 21 días; tras el de 21 se da por dominado y se borra). Acierto fuera de plazo no adelanta nada.
-- XP del repaso: 4 por acierto de un ejercicio vencido, 1 por acierto de relleno; tope 50 al día.
-- Devuelve los XP concedidos (siempre 0 para 'leccion'; la lección da su XP en completar_leccion).
CREATE OR REPLACE FUNCTION public.registrar_respuestas(p_origen text, p_items jsonb)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  uid uuid := auth.uid();
  hoy date := (now() AT TIME ZONE 'Europe/Madrid')::date;
  intervalos integer[] := ARRAY[1, 3, 7, 21];
  it jsonb;
  l text; i integer; ok boolean;
  r repaso_programado%ROWTYPE;
  vencido boolean;
  xp integer := 0;
  usado integer;
  n integer := 0;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'no autenticado'; END IF;
  IF p_origen NOT IN ('leccion', 'repaso') THEN RAISE EXCEPTION 'origen no valido'; END IF;
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' THEN RETURN 0; END IF;
  IF jsonb_array_length(p_items) > 40 THEN RAISE EXCEPTION 'demasiadas respuestas'; END IF;

  FOR it IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    l := it->>'l'; i := (it->>'i')::integer; ok := (it->>'ok')::boolean;
    IF l IS NULL OR i IS NULL OR ok IS NULL OR i < 0 OR i > 32000 THEN CONTINUE; END IF;
    IF NOT EXISTS (SELECT 1 FROM lesson_catalog WHERE id = l) THEN CONTINUE; END IF;
    IF p_origen = 'repaso' AND NOT EXISTS (SELECT 1 FROM lesson_progress WHERE user_id = uid AND lesson_id = l) THEN CONTINUE; END IF;

    INSERT INTO ejercicio_respuestas (user_id, lesson_id, ejercicio_idx, acierto, origen) VALUES (uid, l, i, ok, p_origen);
    n := n + 1;

    SELECT * INTO r FROM repaso_programado WHERE user_id = uid AND lesson_id = l AND ejercicio_idx = i;
    vencido := FOUND AND r.proximo <= hoy;

    IF NOT ok THEN
      INSERT INTO repaso_programado (user_id, lesson_id, ejercicio_idx, etapa, proximo, fallos)
      VALUES (uid, l, i, 0, hoy + intervalos[1], 1)
      ON CONFLICT (user_id, lesson_id, ejercicio_idx) DO UPDATE
        SET etapa = 0, proximo = hoy + intervalos[1], fallos = repaso_programado.fallos + 1, updated_at = now();
    ELSIF p_origen = 'repaso' THEN
      IF vencido THEN
        xp := xp + 4;
        IF r.etapa >= 3 THEN
          DELETE FROM repaso_programado WHERE user_id = uid AND lesson_id = l AND ejercicio_idx = i;
        ELSE
          UPDATE repaso_programado SET etapa = r.etapa + 1, proximo = hoy + intervalos[r.etapa + 2], updated_at = now()
          WHERE user_id = uid AND lesson_id = l AND ejercicio_idx = i;
        END IF;
      ELSE
        xp := xp + 1;
      END IF;
    END IF;
  END LOOP;

  IF p_origen = 'repaso' AND n > 0 THEN
    INSERT INTO daily_activity (user_id, day) VALUES (uid, hoy) ON CONFLICT DO NOTHING;
    SELECT xp_repaso INTO usado FROM daily_activity WHERE user_id = uid AND day = hoy FOR UPDATE;
    xp := GREATEST(0, LEAST(xp, 50 - COALESCE(usado, 0)));
    UPDATE daily_activity SET xp_repaso = xp_repaso + xp WHERE user_id = uid AND day = hoy;
    PERFORM _dar_xp(uid, xp);  -- un repaso también cuenta como actividad del día para la racha
    RETURN xp;
  END IF;
  RETURN 0;
END $$;
REVOKE ALL ON FUNCTION public.registrar_respuestas(text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.registrar_respuestas(text, jsonb) TO authenticated;

-- 5. Estado para pintar dashboard, ruta y perfil (una sola llamada) ---------------------------------
CREATE OR REPLACE FUNCTION public.mi_estado_aprendizaje()
RETURNS json LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  uid uuid := auth.uid();
  hoy date := (now() AT TIME ZONE 'Europe/Madrid')::date;
  lunes date := date_trunc('week', (now() AT TIME ZONE 'Europe/Madrid'))::date;
  p profiles%ROWTYPE;
  lec integer; tocan integer;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'no autenticado'; END IF;
  SELECT * INTO p FROM profiles WHERE id = uid;
  SELECT COALESCE(lessons, 0) INTO lec FROM daily_activity WHERE user_id = uid AND day = hoy;
  SELECT count(*) INTO tocan FROM repaso_programado WHERE user_id = uid AND proximo <= hoy;
  RETURN json_build_object(
    'meta', COALESCE(p.daily_goal, 1),
    'lecciones_hoy', COALESCE(lec, 0),
    'repaso_hoy', tocan,
    'protector', (COALESCE(p.proteccion_disponible, true) OR p.proteccion_semana IS NULL OR p.proteccion_semana < lunes)
  );
END $$;
REVOKE ALL ON FUNCTION public.mi_estado_aprendizaje() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mi_estado_aprendizaje() TO authenticated;
