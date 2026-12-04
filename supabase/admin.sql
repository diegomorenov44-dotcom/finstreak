-- Añadir campo de administrador a profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT false;

-- Política para que los admins puedan leer todos los perfiles
CREATE POLICY "Admins leen todos los perfiles"
  ON profiles FOR SELECT
  USING (
    auth.uid() = id
    OR EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true
    )
  );

-- Política para que los admins gestionen retos
CREATE POLICY "Admins gestionan retos"
  ON challenges FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true));

-- Política para que los admins gestionen preguntas
CREATE POLICY "Admins gestionan preguntas"
  ON questions FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true));

-- Política para que los admins gestionen categorías
CREATE POLICY "Admins gestionan categorias"
  ON categories FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_admin = true));

-- IMPORTANTE: Ejecuta esto para hacerte administrador
-- Reemplaza TU_EMAIL con tu email real
UPDATE profiles
SET is_admin = true
WHERE id = (SELECT id FROM auth.users WHERE email = 'TU_EMAIL');
