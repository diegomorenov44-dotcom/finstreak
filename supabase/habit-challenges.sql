-- =============================================
-- FINSTREAK — Sistema de retos de hábitos
-- Ejecuta DESPUÉS de schema.sql y seed-challenges.sql
-- =============================================

-- Añadir tipo y datos de hábito a challenges
ALTER TABLE challenges
  ADD COLUMN IF NOT EXISTS type TEXT CHECK (type IN ('quiz', 'habit')) DEFAULT 'quiz',
  ADD COLUMN IF NOT EXISTS habit_target INTEGER,
  ADD COLUMN IF NOT EXISTS habit_unit TEXT,
  ADD COLUMN IF NOT EXISTS habit_duration_days INTEGER;

-- Tabla de registros de hábitos
CREATE TABLE IF NOT EXISTS habit_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  challenge_id UUID REFERENCES challenges(id) ON DELETE CASCADE,
  value NUMERIC DEFAULT 1,
  logged_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  notes TEXT
);

ALTER TABLE habit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Ver mis hábitos" ON habit_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Insertar mis hábitos" ON habit_logs FOR INSERT WITH CHECK (auth.uid() = user_id);

-- =============================================
-- RETOS DE HÁBITOS
-- =============================================

-- Hábito 1: Abre tu primera cuenta remunerada
INSERT INTO challenges (id, title, description, content, difficulty, category_id, xp_reward, type, habit_target, habit_unit, habit_duration_days)
VALUES (
  'fab10001-0000-0000-0000-000000000001',
  'Abre tu primera cuenta remunerada',
  'Pon tu dinero a trabajar. Abre una cuenta remunerada y empieza a cobrar intereses por tu ahorro.',
  'Este reto es sencillo pero muy valioso: abrir una cuenta remunerada para que tu dinero no esté parado.

**¿Qué necesitas hacer?**
1. Compara las mejores cuentas remuneradas del momento (Renault Bank, Trade Republic, MyInvestor, Openbank...)
2. Elige la que mejor se adapte a ti: sin comisiones, buena TAE, sin requisitos imposibles
3. Abre la cuenta (100% online, tarda 10-15 minutos)
4. Transfiere tu fondo de emergencia o ahorros a esa cuenta

**Cuentas remuneradas populares en España (2025):**
- Trade Republic: ~3% TAE (también bróker de inversión)
- Renault Bank: hasta 3% TAE en depósitos
- MyInvestor: cuenta remunerada + fondos indexados
- Openbank: cuenta con rentabilidad variable

**Recuerda:**
- Verifica que está cubierta por el FGD hasta 100.000€
- Sin comisiones de mantenimiento
- Liquidez inmediata (puedes sacar el dinero cuando quieras)

Cuando la hayas abierto, marca este reto como completado.',
  'basico',
  '11111111-1111-1111-1111-111111111111',
  50,
  'habit',
  1,
  'acción',
  NULL
);

-- Hábito 2: Ahorra 3€ al día durante 30 días
INSERT INTO challenges (id, title, description, content, difficulty, category_id, xp_reward, type, habit_target, habit_unit, habit_duration_days)
VALUES (
  'fab10002-0000-0000-0000-000000000002',
  'Reto: ahorra 3€ al día',
  '3€ al día son 90€ al mes y 1.080€ al año. Pequeños hábitos, grandes resultados.',
  '¿Parece poco? Hagamos las cuentas:
- 3€ al día × 30 días = 90€ al mes
- 90€ al mes × 12 meses = 1.080€ al año
- 1.080€ al año durante 10 años = 10.800€ (sin contar intereses)
- Si los inviertes al 7% anual → más de 15.000€

**¿Cómo ahorrar 3€ al día?**
No se trata de sufrir, sino de pequeños cambios:
- Llevar café de casa en lugar de comprarlo → ahorra 2-3€
- Cocinar el tupper para el trabajo 2 días a la semana → ahorra 8-10€
- Cancelar una suscripción que no usas → ahorra 5-15€
- Comparar precio antes de comprar online → ahorra variable

**El truco: automatizar**
Programa una transferencia automática de 90€ el día que cobras tu nómina. No lo verás y no lo echarás de menos.

**Registra tu progreso cada día en este reto.**
Cada vez que ahorres tus 3€ (o más), anótalo aquí. Al cabo de 30 días habrás demostrado que puedes.',
  'basico',
  '11111111-1111-1111-1111-111111111111',
  100,
  'habit',
  90,
  'euros',
  30
);

-- Hábito 3: Ahorra el 10% de tu sueldo este mes
INSERT INTO challenges (id, title, description, content, difficulty, category_id, xp_reward, type, habit_target, habit_unit, habit_duration_days)
VALUES (
  'fab10003-0000-0000-0000-000000000003',
  'Ahorra el 10% de tu sueldo',
  'El primer principio del enriquecimiento: págate a ti primero. Automatiza el 10% antes de gastar.',
  'El principio más antiguo de las finanzas personales: "págate a ti primero".

Antes de pagar el alquiler, la compra, el gym... transfiere el 10% de tu nómina a tu cuenta de ahorro. Automáticamente. El mismo día que cobras.

**¿Por qué el 10%?**
Es la cifra clásica recomendada por libros de finanzas desde hace décadas (El hombre más rico de Babilonia, Padre Rico Padre Pobre...). Es suficiente para construir riqueza sin suponer un sacrificio excesivo.

**¿Y si no llego al 10%?**
Empieza por el 5% o incluso el 1%. Lo importante es el hábito, no la cifra. Auméntalo progresivamente.

**Cómo hacerlo:**
1. Calcula el 10% de tu sueldo neto
2. El día que cobras, transfiere esa cantidad a una cuenta separada
3. Trátalo como si ese dinero no existiera
4. Anota aquí cuánto has ahorrado este mes

**Ejemplo:**
Sueldo neto 1.600€ → Ahorra 160€ automáticamente → Vives con 1.440€
En un año: 1.920€ ahorrados sin esfuerzo.',
  'basico',
  '11111111-1111-1111-1111-111111111111',
  75,
  'habit',
  100,
  'porcentaje',
  30
);

-- Hábito 4: Registra todos tus gastos durante 7 días
INSERT INTO challenges (id, title, description, content, difficulty, category_id, xp_reward, type, habit_target, habit_unit, habit_duration_days)
VALUES (
  'fab10004-0000-0000-0000-000000000004',
  '7 días registrando cada euro',
  'No puedes mejorar lo que no mides. Descubre en qué te gastas el dinero realmente.',
  'La mayoría de personas no saben en qué se gastan su dinero. Este reto te va a sorprender.

Durante 7 días, anota CADA gasto que hagas, por pequeño que sea:
- El café de la mañana
- El parking
- La compra del supermercado
- La cerveza del jueves
- La suscripción que no usas

**¿Para qué sirve?**
Al final de los 7 días tendrás una imagen real de tus hábitos de gasto. La mayoría de personas descubren gastos "invisibles" que suman 100-200€ al mes sin que se den cuenta.

**Cómo hacerlo:**
Opciones para registrar gastos:
- App: Fintonic, Money Manager, Wallet
- Hoja de cálculo de Google
- Notas del móvil
- Libreta en papel

**Categorías sugeridas:**
- Alimentación (supermercado + restaurantes)
- Transporte
- Ocio y entretenimiento
- Suscripciones
- Otros

Cada día que registres tus gastos, marca un check aquí. En 7 días habrás completado el reto.',
  'basico',
  '11111111-1111-1111-1111-111111111111',
  60,
  'habit',
  7,
  'días',
  7
);
