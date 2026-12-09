-- Seguridad de XP y racha: solo el servidor concede puntos. NO aplicado al remoto.
-- ORDEN: 1) lesson-progress.sql  2) este archivo  3) npm run sync-curso y ejecutar
--        supabase/generated/lesson-catalog-data.sql  4) desplegar el cliente nuevo.
-- (Si se aplica este SQL antes que el cliente nuevo, los retos actuales dejan de dar XP.)

CREATE TABLE IF NOT EXISTS lesson_catalog (
  id text PRIMARY KEY CHECK (char_length(id) BETWEEN 1 AND 40),
  xp integer NOT NULL CHECK (xp BETWEEN 0 AND 500)
);
ALTER TABLE lesson_catalog ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Leer catalogo" ON lesson_catalog FOR SELECT TO authenticated USING (true);

-- Suma XP y actualiza la racha con la fecha de Madrid. Solo la llaman las RPC de abajo.
CREATE OR REPLACE FUNCTION public._dar_xp(p_user uuid, p_xp integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  hoy date := (now() AT TIME ZONE 'Europe/Madrid')::date;
  p profiles%ROWTYPE;
BEGIN
  SELECT * INTO p FROM profiles WHERE id = p_user FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'perfil no encontrado'; END IF;
  UPDATE profiles SET
    xp = COALESCE(p.xp, 0) + p_xp,
    streak = CASE
      WHEN p.last_activity_date = hoy THEN COALESCE(p.streak, 0)
      WHEN p.last_activity_date = hoy - 1 THEN COALESCE(p.streak, 0) + 1
      ELSE 1 END,
    last_activity_date = hoy
  WHERE id = p_user;
END $$;
REVOKE ALL ON FUNCTION public._dar_xp(uuid, integer) FROM PUBLIC, anon, authenticated;

-- Lección: XP según lesson_catalog, una sola vez por usuario. Devuelve los XP concedidos (0 si repetida).
CREATE OR REPLACE FUNCTION public.completar_leccion(p_lesson_id text, p_aciertos integer DEFAULT 0)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  uid uuid := auth.uid();
  v_xp integer;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'no autenticado'; END IF;
  SELECT xp INTO v_xp FROM lesson_catalog WHERE id = p_lesson_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'leccion inexistente'; END IF;
  INSERT INTO lesson_progress (user_id, lesson_id, score, xp_earned)
  VALUES (uid, p_lesson_id, GREATEST(0, LEAST(COALESCE(p_aciertos, 0), 1000)), v_xp)
  ON CONFLICT (user_id, lesson_id) DO NOTHING;
  IF NOT FOUND THEN RETURN 0; END IF;
  PERFORM _dar_xp(uid, v_xp);
  RETURN v_xp;
END $$;

-- Reto (quiz u hábito): XP según la tabla challenges, una sola vez por usuario.
-- Quiz: proporcional a los aciertos (limitados al nº de preguntas). Hábito: exige haber registrado el objetivo.
CREATE OR REPLACE FUNCTION public.completar_reto(p_challenge_id uuid, p_score integer DEFAULT 0)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  uid uuid := auth.uid();
  c challenges%ROWTYPE;
  n integer; s integer; v_xp integer; total numeric;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'no autenticado'; END IF;
  SELECT * INTO c FROM challenges WHERE id = p_challenge_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'reto inexistente'; END IF;
  IF EXISTS (SELECT 1 FROM user_challenges WHERE user_id = uid AND challenge_id = c.id) THEN RETURN 0; END IF;

  IF c.type = 'habit' THEN
    SELECT COALESCE(SUM(value), 0) INTO total FROM habit_logs WHERE user_id = uid AND challenge_id = c.id;
    IF c.habit_unit = 'acción' THEN
      IF total <= 0 THEN RAISE EXCEPTION 'hábito sin registrar'; END IF;
    ELSIF total < COALESCE(c.habit_target, 1) THEN
      RAISE EXCEPTION 'objetivo del hábito no alcanzado';
    END IF;
    s := COALESCE(c.habit_target, 1);
    v_xp := c.xp_reward;
  ELSE
    SELECT count(*) INTO n FROM questions WHERE challenge_id = c.id;
    s := GREATEST(0, LEAST(COALESCE(p_score, 0), n));
    v_xp := CASE WHEN n = 0 THEN 0 ELSE round(s::numeric / n * c.xp_reward) END;
  END IF;

  INSERT INTO user_challenges (user_id, challenge_id, score) VALUES (uid, c.id, s)
  ON CONFLICT (user_id, challenge_id) DO NOTHING;
  IF NOT FOUND THEN RETURN 0; END IF;
  PERFORM _dar_xp(uid, v_xp);
  RETURN v_xp;
END $$;

REVOKE ALL ON FUNCTION public.completar_leccion(text, integer) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.completar_reto(uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.completar_leccion(text, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.completar_reto(uuid, integer) TO authenticated;

-- Los clientes ya no escriben progreso directamente: solo las RPC.
DROP POLICY IF EXISTS "Guardar mi progreso" ON lesson_progress;
DROP POLICY IF EXISTS "Insertar mis retos" ON user_challenges;
REVOKE INSERT, UPDATE, DELETE ON lesson_progress FROM authenticated, anon;
REVOKE INSERT, UPDATE, DELETE ON user_challenges FROM authenticated, anon;

-- profiles: el rol authenticated solo puede tocar datos de presentación.
-- Quedan fuera xp, streak, last_activity_date e is_admin (la RLS por fila sigue aplicando).
REVOKE INSERT, UPDATE ON profiles FROM authenticated, anon;
GRANT INSERT (id, username, full_name, avatar_url) ON profiles TO authenticated;
GRANT UPDATE (username, full_name, avatar_url) ON profiles TO authenticated;
-- Los INSERT del trigger handle_new_user y de las RPC corren como propietario (SECURITY DEFINER).
