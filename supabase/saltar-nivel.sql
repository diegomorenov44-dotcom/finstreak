-- Saltar niveles: examen de salto corregido en el servidor (2026-12-09).
-- ORDEN: después de aprendizaje-v2.sql. Idempotente. Luego: npm run sync-curso y ejecutar
-- supabase/generated/lesson-catalog-data.sql (rellena también examen_banco).
--
-- Cómo funciona:
-- - examen_banco guarda la solución de los ejercicios corregibles (quiz, vf, huecos, numero).
--   Nadie la puede leer desde la app (RLS sin políticas): solo la usa saltar_a_modulo.
-- - La app envía 12 respuestas de lecciones ANTERIORES al módulo destino que el alumno aún no ha hecho.
-- - Con 10 o más aciertos, todas las lecciones anteriores al destino quedan «convalidadas»
--   (lesson_progress con convalidada = true y 0 XP) y se dan 25 XP fijos por salto.
-- - Máximo 3 intentos al día. Los fallos de un examen aprobado se programan en el repaso.

ALTER TABLE lesson_catalog ADD COLUMN IF NOT EXISTS orden integer;
ALTER TABLE lesson_progress ADD COLUMN IF NOT EXISTS convalidada boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS examen_banco (
  lesson_id text NOT NULL REFERENCES lesson_catalog(id) ON DELETE CASCADE,
  idx smallint NOT NULL CHECK (idx >= 0),
  tipo text NOT NULL CHECK (tipo IN ('quiz', 'vf', 'huecos', 'numero')),
  solucion numeric NOT NULL,          -- índice correcto, 1/0 para vf, o el número esperado
  tolerancia numeric NOT NULL DEFAULT 0,
  PRIMARY KEY (lesson_id, idx)
);
ALTER TABLE examen_banco ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON examen_banco FROM authenticated, anon;

CREATE TABLE IF NOT EXISTS examen_intentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  destino text NOT NULL,
  aciertos integer NOT NULL,
  total integer NOT NULL,
  aprobado boolean NOT NULL,
  day date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS examen_intentos_user_day_idx ON examen_intentos (user_id, day);
ALTER TABLE examen_intentos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Ver mis intentos" ON examen_intentos;
CREATE POLICY "Ver mis intentos" ON examen_intentos FOR SELECT TO authenticated USING (auth.uid() = user_id);
REVOKE INSERT, UPDATE, DELETE ON examen_intentos FROM authenticated, anon;

-- p_destino: id de la primera lección del módulo al que se quiere saltar (p. ej. 'm11-l01').
-- p_items: [{"l":"m06-l03","i":4,"r":2}, ...]  r = índice elegido, true/false o número.
-- Devuelve {"aprobado":bool,"aciertos":n,"total":n,"convalidadas":n,"xp":n,"restantes":n,"detalle":[{"l","i","ok"}]}.
CREATE OR REPLACE FUNCTION public.saltar_a_modulo(p_destino text, p_items jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  uid uuid := auth.uid();
  hoy date := (now() AT TIME ZONE 'Europe/Madrid')::date;
  v_orden integer;
  usados integer;
  it jsonb;
  l text; i integer; r jsonb;
  b examen_banco%ROWTYPE;
  ok boolean;
  n integer := 0; aciertos integer := 0;
  vistos text[] := '{}';
  detalle jsonb := '[]'::jsonb;
  aprobado boolean;
  conv integer := 0;
  v_xp integer := 0;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'no autenticado'; END IF;
  SELECT orden INTO v_orden FROM lesson_catalog WHERE id = p_destino;
  IF v_orden IS NULL THEN RAISE EXCEPTION 'destino no valido'; END IF;
  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) <> 12 THEN
    RAISE EXCEPTION 'el examen tiene 12 preguntas';
  END IF;

  SELECT count(*) INTO usados FROM examen_intentos WHERE user_id = uid AND day = hoy;
  IF usados >= 3 THEN RAISE EXCEPTION 'limite de intentos'; END IF;

  FOR it IN SELECT * FROM jsonb_array_elements(p_items) LOOP
    l := it->>'l'; i := (it->>'i')::integer; r := it->'r';
    IF l IS NULL OR i IS NULL OR r IS NULL THEN RAISE EXCEPTION 'respuesta incompleta'; END IF;
    IF (l || '#' || i) = ANY (vistos) THEN RAISE EXCEPTION 'pregunta repetida'; END IF;
    vistos := vistos || (l || '#' || i);
    -- Solo cuentan preguntas de lecciones anteriores al destino que el alumno aún no tiene.
    IF NOT EXISTS (SELECT 1 FROM lesson_catalog WHERE id = l AND orden < v_orden) THEN RAISE EXCEPTION 'pregunta fuera del salto'; END IF;
    IF EXISTS (SELECT 1 FROM lesson_progress WHERE user_id = uid AND lesson_id = l) THEN RAISE EXCEPTION 'pregunta ya superada'; END IF;
    SELECT * INTO b FROM examen_banco WHERE lesson_id = l AND idx = i;
    IF NOT FOUND THEN RAISE EXCEPTION 'pregunta no corregible'; END IF;

    ok := CASE
      WHEN b.tipo = 'vf' THEN jsonb_typeof(r) = 'boolean' AND (r::text::boolean) = (b.solucion = 1)
      WHEN b.tipo = 'numero' THEN jsonb_typeof(r) = 'number' AND abs((r::text)::numeric - b.solucion) <= b.tolerancia + 0.000000001
      ELSE jsonb_typeof(r) = 'number' AND (r::text)::numeric = b.solucion
    END;
    n := n + 1;
    IF ok THEN aciertos := aciertos + 1; END IF;
    detalle := detalle || jsonb_build_object('l', l, 'i', i, 'ok', ok);
  END LOOP;

  aprobado := aciertos >= 10;
  INSERT INTO examen_intentos (user_id, destino, aciertos, total, aprobado, day)
  VALUES (uid, p_destino, aciertos, n, aprobado, hoy);

  IF aprobado THEN
    INSERT INTO lesson_progress (user_id, lesson_id, score, xp_earned, convalidada)
    SELECT uid, c.id, 0, 0, true FROM lesson_catalog c
    WHERE c.orden < v_orden
    ON CONFLICT (user_id, lesson_id) DO NOTHING;
    GET DIAGNOSTICS conv = ROW_COUNT;

    -- Lo fallado vuelve mañana en el repaso.
    INSERT INTO repaso_programado (user_id, lesson_id, ejercicio_idx, etapa, proximo, fallos)
    SELECT uid, d->>'l', (d->>'i')::smallint, 0, hoy + 1, 1
    FROM jsonb_array_elements(detalle) d WHERE NOT (d->>'ok')::boolean
    ON CONFLICT (user_id, lesson_id, ejercicio_idx) DO UPDATE
      SET etapa = 0, proximo = hoy + 1, fallos = repaso_programado.fallos + 1, updated_at = now();

    IF conv > 0 THEN
      v_xp := 25;
      PERFORM _dar_xp(uid, v_xp);
    END IF;
  END IF;

  RETURN jsonb_build_object('aprobado', aprobado, 'aciertos', aciertos, 'total', n,
    'convalidadas', conv, 'xp', v_xp, 'restantes', GREATEST(0, 2 - usados), 'detalle', detalle);
END $$;
REVOKE ALL ON FUNCTION public.saltar_a_modulo(text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.saltar_a_modulo(text, jsonb) TO authenticated;
