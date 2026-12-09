-- Progreso de las lecciones del curso «Finanzas para Empezar».
-- NO aplicado al proyecto remoto: ejecutar a mano en el SQL Editor de Supabase cuando Diego lo apruebe.
-- Solo guarda el id de la lección (texto del contenido en content/curso/), sin datos personales.

CREATE TABLE IF NOT EXISTS lesson_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  lesson_id text NOT NULL CHECK (char_length(lesson_id) BETWEEN 1 AND 40),
  score integer NOT NULL DEFAULT 0 CHECK (score >= 0),
  xp_earned integer NOT NULL DEFAULT 0 CHECK (xp_earned >= 0 AND xp_earned <= 500),
  completed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, lesson_id)
);

CREATE INDEX IF NOT EXISTS lesson_progress_user_idx ON lesson_progress (user_id);

ALTER TABLE lesson_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Ver mi progreso" ON lesson_progress
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Guardar mi progreso" ON lesson_progress
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
-- Sin UPDATE ni DELETE: cada lección puntúa una sola vez (evita repetir XP).
