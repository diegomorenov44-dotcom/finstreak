-- =============================================
-- CORRECCIÓN: Eliminar políticas conflictivas
-- =============================================

DROP POLICY IF EXISTS "Admins leen todos los perfiles" ON profiles;
DROP POLICY IF EXISTS "Admins gestionan retos" ON challenges;
DROP POLICY IF EXISTS "Admins gestionan preguntas" ON questions;
DROP POLICY IF EXISTS "Admins gestionan categorias" ON categories;

-- Función auxiliar sin recursión para verificar si el usuario es admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT COALESCE(
    (SELECT is_admin FROM profiles WHERE id = auth.uid()),
    false
  )
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Políticas para challenges (INSERT, UPDATE, DELETE solo para admins)
CREATE POLICY "Admins insertan retos"
  ON challenges FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins actualizan retos"
  ON challenges FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "Admins eliminan retos"
  ON challenges FOR DELETE
  USING (public.is_admin());

-- Políticas para questions
CREATE POLICY "Admins insertan preguntas"
  ON questions FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins actualizan preguntas"
  ON questions FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "Admins eliminan preguntas"
  ON questions FOR DELETE
  USING (public.is_admin());

-- Políticas para categories
CREATE POLICY "Admins insertan categorias"
  ON categories FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins actualizan categorias"
  ON categories FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "Admins eliminan categorias"
  ON categories FOR DELETE
  USING (public.is_admin());

-- Hacerte administrador (ya con tu email)
UPDATE profiles
SET is_admin = true
WHERE id = (SELECT id FROM auth.users WHERE email = 'diegomoreno.v44@gmail.com');
