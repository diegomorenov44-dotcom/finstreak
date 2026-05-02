-- =============================================
-- FINSTREAK — Esquema de base de datos
-- Ejecuta este archivo en Supabase > SQL Editor
-- =============================================

-- Perfiles de usuario (extiende auth.users)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  xp INTEGER DEFAULT 0,
  streak INTEGER DEFAULT 0,
  last_activity_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Categorías de retos
CREATE TABLE categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  color TEXT
);

-- Retos financieros
CREATE TABLE challenges (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  content TEXT NOT NULL,
  difficulty TEXT CHECK (difficulty IN ('basico', 'intermedio', 'avanzado')) DEFAULT 'basico',
  category_id UUID REFERENCES categories(id),
  xp_reward INTEGER DEFAULT 10,
  scheduled_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Preguntas del quiz
CREATE TABLE questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  challenge_id UUID REFERENCES challenges(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_answer TEXT CHECK (correct_answer IN ('a', 'b', 'c', 'd')) NOT NULL,
  explanation TEXT,
  order_num INTEGER DEFAULT 1
);

-- Retos completados por usuario
CREATE TABLE user_challenges (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  challenge_id UUID REFERENCES challenges(id) ON DELETE CASCADE,
  score INTEGER DEFAULT 0,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, challenge_id)
);

-- =============================================
-- SEGURIDAD: Row Level Security (RLS)
-- =============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- Perfiles: cada usuario solo ve y edita el suyo
CREATE POLICY "Usuarios ven su perfil" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Usuarios editan su perfil" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Insertar perfil propio" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Retos: todos los usuarios autenticados pueden leer
CREATE POLICY "Leer retos" ON challenges FOR SELECT TO authenticated USING (true);

-- Preguntas: todos los usuarios autenticados pueden leer
CREATE POLICY "Leer preguntas" ON questions FOR SELECT TO authenticated USING (true);

-- Categorías: lectura pública para autenticados
CREATE POLICY "Leer categorías" ON categories FOR SELECT TO authenticated USING (true);

-- Retos de usuario: cada uno gestiona los suyos
CREATE POLICY "Ver mis retos" ON user_challenges FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Insertar mis retos" ON user_challenges FOR INSERT WITH CHECK (auth.uid() = user_id);

-- =============================================
-- DATOS DE EJEMPLO
-- =============================================

INSERT INTO categories (id, name, description, icon, color) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Ahorro', 'Conceptos básicos de ahorro', '💰', '#00C853'),
  ('22222222-2222-2222-2222-222222222222', 'Inversión', 'Activos financieros e inversión', '📈', '#FF6D00'),
  ('33333333-3333-3333-3333-333333333333', 'Deuda', 'Gestión de deudas y crédito', '💳', '#1A1A2E');

-- Reto 1 — Hoy
INSERT INTO challenges (id, title, description, content, difficulty, category_id, xp_reward, scheduled_date)
VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  '¿Qué es una cuenta remunerada?',
  'Descubre cómo tu dinero puede trabajar para ti mientras duerme.',
  'Una cuenta remunerada es una cuenta bancaria que ofrece un interés sobre el saldo que mantienes en ella.

A diferencia de una cuenta corriente normal (que no paga nada), una cuenta remunerada te da un porcentaje anual sobre tu dinero parado.

**¿Cómo funciona?**
Si tienes 5.000€ en una cuenta remunerada al 3% TAE anual, al cabo de un año habrás ganado aproximadamente 150€ sin hacer nada.

**¿Es seguro?**
Sí. Al igual que el resto de depósitos bancarios en España, está cubierto por el Fondo de Garantía de Depósitos (FGD) hasta 100.000€ por titular y entidad.

**¿Cuándo usar una cuenta remunerada?**
Es ideal para tu fondo de emergencia o para el dinero que no necesitas en el corto plazo pero quieres tener accesible.',
  'basico',
  '11111111-1111-1111-1111-111111111111',
  15,
  CURRENT_DATE
);

INSERT INTO questions (challenge_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation, order_num)
VALUES
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  '¿Qué diferencia principal tiene una cuenta remunerada frente a una cuenta corriente normal?',
  'La cuenta remunerada no permite hacer transferencias',
  'La cuenta remunerada paga intereses por el saldo depositado',
  'La cuenta remunerada no tiene comisiones nunca',
  'La cuenta remunerada solo existe en bancos digitales',
  'b',
  'La principal diferencia es que la cuenta remunerada genera intereses sobre el saldo que mantienes, mientras que una cuenta corriente normal no ofrece ninguna rentabilidad.',
  1
),
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'Si tienes 10.000€ en una cuenta remunerada al 2% TAE, ¿cuánto ganarás aproximadamente en un año?',
  '20€',
  '2.000€',
  '200€',
  '20.000€',
  'c',
  '10.000€ × 2% = 200€ al año. La TAE (Tasa Anual Equivalente) indica el rendimiento anual real de un producto financiero.',
  2
),
(
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  '¿Hasta qué importe cubre el Fondo de Garantía de Depósitos (FGD) en España?',
  '10.000€ por titular',
  '50.000€ por cuenta',
  '100.000€ por titular y entidad',
  '1.000.000€ en total',
  'c',
  'El FGD garantiza hasta 100.000€ por titular y entidad bancaria. Si tienes más dinero, lo recomendable es distribuirlo entre varias entidades.',
  3
);

-- Reto 2 — Ayer
INSERT INTO challenges (id, title, description, content, difficulty, category_id, xp_reward, scheduled_date)
VALUES (
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  '¿Qué es la TAE?',
  'Entiende la Tasa Anual Equivalente y por qué es clave para comparar productos financieros.',
  'La TAE (Tasa Anual Equivalente) es el indicador que te permite comparar el coste real de un préstamo o la rentabilidad real de un depósito.

**¿Por qué existe la TAE?**
Dos productos financieros pueden tener el mismo tipo de interés nominal, pero si uno cobra comisiones y el otro no, al final no son iguales. La TAE lo unifica todo en un solo número.

**TAE en préstamos:**
Cuanto más alta es la TAE, más caro te sale el préstamo. Incluye el tipo de interés + comisiones.

**TAE en depósitos y cuentas:**
Cuanto más alta es la TAE, mayor es la rentabilidad que obtienes.

**Ejemplo práctico:**
Banco A te ofrece un préstamo al 5% TIN con 200€ de comisión de apertura.
Banco B te ofrece un préstamo al 6% TIN sin comisiones.
La TAE del banco A puede ser mayor que la del banco B a pesar del TIN más bajo, dependiendo del plazo.

**Regla de oro:** Compara siempre por TAE, no por TIN.',
  'basico',
  '11111111-1111-1111-1111-111111111111',
  15,
  CURRENT_DATE - INTERVAL '1 day'
);

INSERT INTO questions (challenge_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation, order_num)
VALUES
(
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  '¿Qué incluye la TAE que el TIN no contempla?',
  'Solo los impuestos',
  'Comisiones y gastos del producto financiero',
  'El seguro de vida obligatorio',
  'El plazo de amortización',
  'b',
  'La TAE incluye el tipo de interés nominal (TIN) más las comisiones y gastos, lo que la convierte en un indicador más completo para comparar productos.',
  1
),
(
  'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  'Para comparar dos hipotecas de forma justa, ¿qué indicador deberías usar?',
  'TIN (Tipo de Interés Nominal)',
  'El plazo total del préstamo',
  'TAE (Tasa Anual Equivalente)',
  'La cuota mensual bruta',
  'c',
  'La TAE es el indicador estándar para comparar el coste real de cualquier producto financiero, ya que incorpora todos los gastos asociados.',
  2
);
