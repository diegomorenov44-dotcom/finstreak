-- =============================================
-- FINSTREAK — Pack de retos y categorías
-- Ejecuta en Supabase > SQL Editor
-- =============================================

-- Nuevas categorías
INSERT INTO categories (id, name, description, icon, color) VALUES
  ('44444444-4444-4444-4444-444444444444', 'Hipotecas', 'Todo sobre comprar vivienda y financiación', '🏠', '#2196F3'),
  ('55555555-5555-5555-5555-555555555555', 'Fondos e ETFs', 'Inversión colectiva e indexada', '📊', '#9C27B0'),
  ('66666666-6666-6666-6666-666666666666', 'Impuestos', 'IRPF, declaración de la renta y fiscalidad', '🧾', '#FF5722'),
  ('77777777-7777-7777-7777-777777777777', 'Pensiones', 'Planificación de la jubilación', '👴', '#607D8B')
ON CONFLICT (id) DO NOTHING;


-- =============================================
-- RETO 3 — Interés compuesto
-- =============================================
INSERT INTO challenges (id, title, description, content, difficulty, category_id, xp_reward, scheduled_date)
VALUES (
  '00000003-0000-0000-0000-000000000003',
  'El poder del interés compuesto',
  'La octava maravilla del mundo según Einstein. Entiende por qué empezar a invertir joven es la mejor decisión.',
  'El interés compuesto es el proceso por el cual los intereses que genera tu dinero también generan intereses a su vez.

**Interés simple vs compuesto:**
- Interés simple: 1.000€ al 5% anual → ganas 50€ cada año → después de 10 años: 1.500€
- Interés compuesto: 1.000€ al 5% anual → el primer año ganas 50€, pero el segundo año ganas intereses sobre 1.050€ → después de 10 años: 1.629€

**¿Por qué importa el tiempo?**
La magia del interés compuesto se dispara con el tiempo:
- 1.000€ al 7% anual durante 10 años → 1.967€
- 1.000€ al 7% anual durante 20 años → 3.870€
- 1.000€ al 7% anual durante 30 años → 7.612€
- 1.000€ al 7% anual durante 40 años → 14.974€

**La regla del 72:**
Divide 72 entre el tipo de interés anual y obtendrás los años que tarda en duplicarse tu dinero.
Ejemplo: al 6% anual → 72/6 = 12 años para duplicar tu inversión.

**Conclusión:** Cuanto antes empieces, menos dinero necesitas aportar para llegar al mismo resultado. El tiempo es tu mayor aliado.',
  'basico',
  '22222222-2222-2222-2222-222222222222',
  15,
  CURRENT_DATE - INTERVAL '2 days'
);

INSERT INTO questions (challenge_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation, order_num) VALUES
('00000003-0000-0000-0000-000000000003',
 '¿En qué se diferencia el interés compuesto del interés simple?',
 'El interés compuesto siempre tiene un tipo más alto',
 'Con el interés compuesto, los intereses generados también producen intereses',
 'El interés simple es siempre más rentable a largo plazo',
 'No hay diferencia si el plazo es corto',
 'b',
 'En el interés compuesto, los rendimientos se reinvierten y a su vez generan más rendimientos. Es por eso que crece de forma exponencial en lugar de lineal.',
 1),
('00000003-0000-0000-0000-000000000003',
 'Usando la regla del 72, ¿en cuántos años se duplica una inversión al 9% anual?',
 '9 años',
 '18 años',
 '8 años',
 '12 años',
 'c',
 '72 ÷ 9 = 8 años. La regla del 72 es una forma rápida de estimar el tiempo necesario para doblar una inversión.',
 2),
('00000003-0000-0000-0000-000000000003',
 '1.000€ al 7% anual con interés compuesto, ¿cuánto serán en 20 años aproximadamente?',
 '2.400€',
 '1.400€',
 '3.870€',
 '7.600€',
 'c',
 '1.000€ × (1,07)^20 ≈ 3.870€. El crecimiento exponencial hace que en 20 años casi cuadrupliques tu inversión inicial.',
 3);


-- =============================================
-- RETO 4 — Fondo de emergencia
-- =============================================
INSERT INTO challenges (id, title, description, content, difficulty, category_id, xp_reward, scheduled_date)
VALUES (
  '00000004-0000-0000-0000-000000000004',
  '¿Qué es un fondo de emergencia?',
  'El primer paso de cualquier plan financiero sólido. Antes de invertir, necesitas esta red de seguridad.',
  'Un fondo de emergencia es una cantidad de dinero guardada específicamente para imprevistos: quedarte sin trabajo, una avería del coche, una factura médica inesperada...

**¿Cuánto debo tener?**
La regla general es tener entre 3 y 6 meses de gastos fijos guardados:
- Si tu situación laboral es estable → 3 meses
- Si eres autónomo o tienes trabajo temporal → 6 meses o más

Ejemplo: si tus gastos mensuales son 1.500€, tu fondo de emergencia debería ser de 4.500€ a 9.000€.

**¿Dónde guardar el fondo de emergencia?**
Debe cumplir tres condiciones:
1. Accesible inmediatamente (no en inversiones que fluctúan)
2. Seguro (cubierto por el FGD)
3. Con algo de rentabilidad para no perder contra la inflación

Lo ideal: una cuenta remunerada o un depósito a corto plazo.

**¿Por qué no invertirlo en bolsa?**
Porque la bolsa puede caer un 30% justo cuando más necesitas el dinero. El fondo de emergencia no es para ganar dinero, es para dormir tranquilo.

**Regla de oro:** Primero el fondo de emergencia. Luego ya inviertes el resto.',
  'basico',
  '11111111-1111-1111-1111-111111111111',
  15,
  CURRENT_DATE - INTERVAL '3 days'
);

INSERT INTO questions (challenge_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation, order_num) VALUES
('00000004-0000-0000-0000-000000000004',
 '¿Cuántos meses de gastos fijos se recomienda tener en el fondo de emergencia?',
 '1 mes',
 '3 a 6 meses',
 '12 meses',
 '2 semanas',
 'b',
 'La recomendación estándar es entre 3 y 6 meses de gastos. Más si tu situación laboral es inestable, menos si tienes un trabajo muy seguro.',
 1),
('00000004-0000-0000-0000-000000000004',
 '¿Cuál es el mejor lugar para guardar el fondo de emergencia?',
 'En acciones de bolsa para que rentabilice',
 'En efectivo debajo del colchón',
 'En una cuenta remunerada o depósito de fácil acceso',
 'En criptomonedas',
 'c',
 'Necesita ser accesible de inmediato, seguro y con algo de rentabilidad. Las cuentas remuneradas cumplen los tres requisitos.',
 2),
('00000004-0000-0000-0000-000000000004',
 'Si tus gastos mensuales son 2.000€, ¿cuál sería un fondo de emergencia adecuado?',
 '500€',
 '2.000€',
 'Entre 6.000€ y 12.000€',
 '50.000€',
 'c',
 '2.000€ × 3 meses = 6.000€ mínimo. 2.000€ × 6 meses = 12.000€ para mayor seguridad.',
 3);


-- =============================================
-- RETO 5 — Inflación
-- =============================================
INSERT INTO challenges (id, title, description, content, difficulty, category_id, xp_reward, scheduled_date)
VALUES (
  '00000005-0000-0000-0000-000000000005',
  'La inflación: el ladrón silencioso',
  'Entiende por qué tener dinero parado en el banco te hace más pobre cada año.',
  'La inflación es el aumento generalizado de los precios a lo largo del tiempo. Si la inflación es del 3% anual, algo que hoy cuesta 100€ costará 103€ el año que viene.

**¿Cómo te afecta el dinero parado?**
Si tienes 10.000€ en una cuenta corriente que no da intereses y la inflación es del 3%:
- Hoy puedes comprar X cosas con 10.000€
- En 10 años solo podrás comprar el equivalente a 7.441€ de hoy

Tu dinero "nominal" sigue siendo 10.000€, pero su poder adquisitivo ha caído un 26%.

**Rentabilidad real vs rentabilidad nominal:**
- Rentabilidad nominal: lo que ves en el extracto bancario
- Rentabilidad real = Rentabilidad nominal - Inflación

Ejemplo: una cuenta al 2% con inflación del 3% → rentabilidad real = -1% (¡estás perdiendo poder adquisitivo!)

**¿Cómo protegerse?**
1. Invertir en activos que históricamente superen la inflación (bolsa, inmuebles)
2. Al menos, tener el dinero en cuentas remuneradas o depósitos
3. Nunca dejar grandes cantidades en cuentas corrientes sin remunerar

**Dato histórico:** La bolsa española ha dado de media un 7-8% anual a largo plazo, superando históricamente la inflación.',
  'basico',
  '11111111-1111-1111-1111-111111111111',
  15,
  CURRENT_DATE - INTERVAL '4 days'
);

INSERT INTO questions (challenge_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation, order_num) VALUES
('00000005-0000-0000-0000-000000000005',
 'Si la inflación es del 3% y tu cuenta da un 1%, ¿cuál es tu rentabilidad real?',
 '+4%',
 '+3%',
 '-2%',
 '0%',
 'c',
 'Rentabilidad real = 1% - 3% = -2%. Aunque nominalmente ganas dinero, en términos de poder adquisitivo estás perdiendo.',
 1),
('00000005-0000-0000-0000-000000000005',
 '¿Qué le pasa al poder adquisitivo de 10.000€ parados en 10 años con inflación del 3%?',
 'Se mantiene igual',
 'Aumenta porque el dinero siempre vale más',
 'Cae aproximadamente a 7.400€ en valor real',
 'Se duplica',
 'c',
 'Con una inflación del 3% anual, en 10 años el poder adquisitivo cae un 26%. Tus 10.000€ solo "compran" lo equivalente a 7.441€ de hoy.',
 2),
('00000005-0000-0000-0000-000000000005',
 '¿Cuál de estas opciones protege mejor contra la inflación a largo plazo?',
 'Cuenta corriente sin intereses',
 'Invertir en bolsa diversificada a largo plazo',
 'Guardar billetes en casa',
 'Depósito al 0,1%',
 'b',
 'Históricamente la bolsa ha dado un 7-8% anual a largo plazo, superando ampliamente la inflación. Es el mejor escudo contra la pérdida de poder adquisitivo.',
 3);


-- =============================================
-- RETO 6 — ¿Qué es un ETF?
-- =============================================
INSERT INTO challenges (id, title, description, content, difficulty, category_id, xp_reward, scheduled_date)
VALUES (
  '00000006-0000-0000-0000-000000000006',
  '¿Qué es un ETF?',
  'La forma más sencilla y barata de invertir en bolsa. El producto favorito de los inversores inteligentes.',
  'Un ETF (Exchange-Traded Fund o Fondo Cotizado) es un fondo de inversión que cotiza en bolsa como si fuera una acción.

**¿Qué significa en la práctica?**
Cuando compras un ETF del S&P 500, estás comprando una pequeña parte de las 500 empresas más grandes de Estados Unidos de una sola vez: Apple, Microsoft, Amazon, Google...

**Ventajas de los ETFs:**
1. Diversificación instantánea: una compra = cientos de empresas
2. Comisiones muy bajas (0,03% - 0,20% anual vs 1-2% de fondos activos)
3. Transparencia: sabes exactamente qué hay dentro
4. Liquidez: puedes comprar y vender en cualquier momento durante el horario de bolsa

**ETFs más populares para empezar:**
- S&P 500 (empresas USA): iShares Core S&P 500 (IVV, CSPX)
- Mundo global: Vanguard FTSE All-World (VWRL)
- Europa: iShares MSCI Europe

**¿Cómo se compran?**
A través de un bróker (DeGiro, Interactive Brokers, Indexa Capital...). Puedes empezar con tan solo 100€.

**Dato importante:** Warren Buffett, el mejor inversor de la historia, recomienda a la mayoría de personas invertir en ETFs de bajo coste en lugar de intentar batir al mercado.',
  'intermedio',
  '55555555-5555-5555-5555-555555555555',
  20,
  CURRENT_DATE - INTERVAL '5 days'
);

INSERT INTO questions (challenge_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation, order_num) VALUES
('00000006-0000-0000-0000-000000000006',
 '¿Qué obtienes cuando compras un ETF del S&P 500?',
 'Acciones solo de Apple',
 'Un préstamo del banco',
 'Participación en las 500 empresas más grandes de EE.UU.',
 'Un seguro de vida',
 'c',
 'Un ETF del S&P 500 replica ese índice, dándote exposición a las 500 mayores empresas americanas con una sola compra.',
 1),
('00000006-0000-0000-0000-000000000006',
 '¿Cuál es una ventaja clave de los ETFs frente a los fondos de gestión activa?',
 'Siempre dan más rentabilidad',
 'Sus comisiones son mucho más bajas',
 'Están garantizados por el gobierno',
 'No tienen ningún riesgo',
 'b',
 'Los ETFs tienen comisiones de 0,03%-0,20% anual frente al 1-2% de los fondos activos. A largo plazo, esa diferencia puede suponer decenas de miles de euros.',
 2),
('00000006-0000-0000-0000-000000000006',
 '¿Qué famoso inversor recomienda los ETFs de bajo coste para la mayoría de personas?',
 'Elon Musk',
 'Warren Buffett',
 'Jeff Bezos',
 'George Soros',
 'b',
 'Warren Buffett ha declarado repetidamente que para la mayoría de inversores, un ETF de bajo coste sobre el S&P 500 es la mejor opción a largo plazo.',
 3);


-- =============================================
-- RETO 7 — IRPF básico
-- =============================================
INSERT INTO challenges (id, title, description, content, difficulty, category_id, xp_reward, scheduled_date)
VALUES (
  '00000007-0000-0000-0000-000000000007',
  '¿Qué es el IRPF?',
  'El impuesto que más dinero te quita. Entenderlo es el primer paso para pagar lo justo.',
  'El IRPF (Impuesto sobre la Renta de las Personas Físicas) es el principal impuesto que pagamos los ciudadanos españoles sobre nuestros ingresos.

**¿Cómo funciona?**
El IRPF es progresivo: cuanto más ganas, mayor porcentaje pagas. Funciona por tramos:

| Tramo (Base liquidable) | Tipo estatal |
|------------------------|--------------|
| Hasta 12.450€ | 9,5% |
| 12.450€ - 20.200€ | 12% |
| 20.200€ - 35.200€ | 15% |
| 35.200€ - 60.000€ | 18,5% |
| Más de 60.000€ | 22,5% |

(A estos tipos se suma el tipo autonómico, que varía según comunidad)

**Importante: funciona por tramos, no sobre el total**
Si ganas 25.000€, NO pagas el 15% de 25.000€. Pagas el 9,5% del primer tramo, el 12% del segundo y el 15% solo del resto.

**¿Qué incluye la renta?**
- Salario del trabajo
- Rendimientos de alquileres
- Ganancias por venta de acciones o fondos
- Intereses bancarios

**La declaración de la renta:**
Cada año entre abril y junio presentas la declaración donde liquidás lo que debes o lo que te devuelven. Si eres asalariado, la empresa ya te retiene el IRPF mensualmente.',
  'basico',
  '66666666-6666-6666-6666-666666666666',
  20,
  CURRENT_DATE - INTERVAL '6 days'
);

INSERT INTO questions (challenge_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation, order_num) VALUES
('00000007-0000-0000-0000-000000000007',
 '¿Qué significa que el IRPF es un impuesto progresivo?',
 'Que sube cada año',
 'Que cuanto más ganas, mayor es el porcentaje que pagas',
 'Que lo pagan solo las empresas',
 'Que se puede evitar legalmente',
 'b',
 'El IRPF es progresivo porque tiene tramos: los primeros euros de renta tributan menos que los últimos. Así quien más gana, más contribuye.',
 1),
('00000007-0000-0000-0000-000000000007',
 'Si ganas 25.000€, ¿pagas el tipo más alto sobre toda tu renta?',
 'Sí, el tipo más alto se aplica a toda la renta',
 'No, cada tramo de renta tributa a su propio tipo',
 'Solo pagas impuestos si ganas más de 30.000€',
 'El tipo es fijo del 20% para todos',
 'b',
 'El IRPF funciona por tramos. Si ganas 25.000€, solo la parte que supera 20.200€ tributa al 15%. Los primeros 12.450€ tributan al 9,5%.',
 2),
('00000007-0000-0000-0000-000000000007',
 '¿Cuándo se presenta la declaración de la renta en España?',
 'En enero',
 'En diciembre',
 'Entre abril y junio del año siguiente',
 'Cada 5 años',
 'c',
 'La campaña de la renta en España tiene lugar entre abril y junio para rendir cuentas del año fiscal anterior.',
 3);


-- =============================================
-- RETO 8 — Hipoteca fija vs variable
-- =============================================
INSERT INTO challenges (id, title, description, content, difficulty, category_id, xp_reward, scheduled_date)
VALUES (
  '00000008-0000-0000-0000-000000000008',
  'Hipoteca fija vs variable: ¿cuál elegir?',
  'La decisión financiera más importante de tu vida. Entiende las diferencias antes de firmar.',
  'Una hipoteca es un préstamo a largo plazo para comprar una vivienda, con la propia casa como garantía. Existen dos tipos principales:

**Hipoteca fija:**
El tipo de interés no cambia durante toda la vida del préstamo.
- Ventaja: sabes exactamente lo que pagarás cada mes
- Ventaja: no te afectan las subidas del Euríbor
- Desventaja: el tipo inicial suele ser algo más alto que el variable

**Hipoteca variable:**
El tipo de interés se actualiza periódicamente según el Euríbor (índice de referencia europeo).
- Ventaja: en épocas de Euríbor bajo, pagas menos
- Desventaja: si sube el Euríbor, tu cuota puede dispararse
- Fórmula habitual: Euríbor + diferencial (ej: Euríbor + 0,80%)

**¿Qué pasó con el Euríbor?**
En 2022, el Euríbor pasó de negativo a superar el 4%. Muchas familias con hipoteca variable vieron sus cuotas aumentar 300-400€ al mes.

**¿Cuándo elegir fija?**
Cuando valoras la estabilidad y el Euríbor está bajo. Ideal para perfiles conservadores.

**¿Cuándo elegir variable?**
Cuando el Euríbor está alto y esperas que baje, o si vas a amortizar rápido.

**Hipoteca mixta:** tipo fijo los primeros años, luego variable. Combina lo mejor de ambas.',
  'intermedio',
  '44444444-4444-4444-4444-444444444444',
  20,
  CURRENT_DATE - INTERVAL '7 days'
);

INSERT INTO questions (challenge_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation, order_num) VALUES
('00000008-0000-0000-0000-000000000008',
 '¿Cuál es la principal ventaja de una hipoteca a tipo fijo?',
 'Siempre tiene el tipo de interés más bajo',
 'La cuota mensual no cambia nunca, dando certeza total',
 'El banco la concede más fácilmente',
 'No tiene gastos de notaría',
 'b',
 'La hipoteca fija ofrece estabilidad: sabes exactamente lo que pagarás cada mes durante toda la vida del préstamo, independientemente de lo que haga el Euríbor.',
 1),
('00000008-0000-0000-0000-000000000008',
 '¿Qué es el Euríbor?',
 'El tipo de interés que cobra el banco por la hipoteca',
 'El índice de referencia europeo que determina el coste de las hipotecas variables',
 'Una comisión de apertura de hipoteca',
 'El precio del metro cuadrado en Europa',
 'b',
 'El Euríbor (Euro Interbank Offered Rate) es el tipo al que los bancos europeos se prestan dinero entre sí. Es el índice de referencia más usado en las hipotecas variables españolas.',
 2),
('00000008-0000-0000-0000-000000000008',
 '¿Qué ocurrió con las hipotecas variables cuando el Euríbor subió al 4% en 2022?',
 'Las cuotas bajaron automáticamente',
 'No pasó nada, las cuotas son fijas',
 'Muchas familias vieron sus cuotas aumentar 300-400€ al mes',
 'Los bancos cancelaron las hipotecas',
 'c',
 'La subida del Euríbor de negativo a +4% en 2022 fue un shock para los hipotecados a tipo variable. Sus cuotas mensuales subieron cientos de euros, demostrando el riesgo de la hipoteca variable.',
 3);


-- =============================================
-- RETO 9 — Plan de pensiones
-- =============================================
INSERT INTO challenges (id, title, description, content, difficulty, category_id, xp_reward, scheduled_date)
VALUES (
  '00000009-0000-0000-0000-000000000009',
  '¿Qué es un plan de pensiones?',
  'Jubilarte sin depender solo de la Seguridad Social. Lo que nadie te enseñó en el colegio.',
  'Un plan de pensiones es un producto de ahorro a largo plazo diseñado para complementar la pensión pública cuando te jubiles.

**¿Por qué necesito uno?**
La pensión pública española está en riesgo. Con el envejecimiento de la población, cada vez hay menos trabajadores para sostener a más jubilados. Muchos expertos prevén que las pensiones futuras serán menores en términos reales.

**¿Cómo funciona?**
Vas aportando dinero periódicamente (mensual, anual...) durante tu vida laboral. Ese dinero se invierte según el perfil de riesgo que elijas (conservador, moderado, agresivo). Al jubilarte, puedes rescatarlo.

**Ventaja fiscal:**
Las aportaciones a planes de pensiones se deducen de la base imponible del IRPF. Si ganas 30.000€ y aportas 1.500€ al plan, pagas IRPF como si ganaras 28.500€.

**Límite de aportación:** 1.500€ al año (en planes individuales).

**Inconveniente principal:**
El dinero queda bloqueado hasta la jubilación (salvo excepciones: paro prolongado, enfermedad grave...).

**Alternativas modernas:**
Muchos jóvenes prefieren los fondos indexados porque tienen menos restricciones y comisiones más bajas. El plan de pensiones solo compensa si la deducción fiscal es significativa (rentas altas).',
  'intermedio',
  '77777777-7777-7777-7777-777777777777',
  20,
  CURRENT_DATE - INTERVAL '8 days'
);

INSERT INTO questions (challenge_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation, order_num) VALUES
('00000009-0000-0000-0000-000000000009',
 '¿Cuál es el principal incentivo fiscal de un plan de pensiones?',
 'No pagas impuestos nunca por ese dinero',
 'Las aportaciones reducen la base imponible del IRPF',
 'El banco te da un regalo por contratar uno',
 'Está exento de IVA',
 'b',
 'Al aportar a un plan de pensiones, reduces tu base imponible en el IRPF. Pagas menos impuestos este año, aunque cuando lo rescates sí tributarás.',
 1),
('00000009-0000-0000-0000-000000000009',
 '¿Cuál es el principal inconveniente de un plan de pensiones?',
 'No tiene ninguna rentabilidad',
 'Las comisiones son demasiado bajas',
 'El dinero está bloqueado hasta la jubilación salvo excepciones',
 'Solo puede contratarlo quien gana más de 50.000€',
 'c',
 'La iliquidez es el gran contra del plan de pensiones. No puedes acceder al dinero libremente hasta jubilarte, lo que lo hace poco flexible.',
 2),
('00000009-0000-0000-0000-000000000009',
 '¿Cuál es el límite anual de aportación a un plan de pensiones individual?',
 '10.000€',
 '1.500€',
 '500€',
 'Sin límite',
 'b',
 'Desde 2021 el límite anual de aportación deducible a planes de pensiones individuales es de 1.500€.',
 3);


-- =============================================
-- RETO 10 — Diversificación
-- =============================================
INSERT INTO challenges (id, title, description, content, difficulty, category_id, xp_reward, scheduled_date)
VALUES (
  '0000000a-0000-0000-0000-00000000000a',
  'No pongas todos los huevos en la misma cesta',
  'La diversificación es la única estrategia gratuita para reducir el riesgo de tus inversiones.',
  'Diversificar significa distribuir tu dinero entre diferentes activos para reducir el riesgo. Si un activo cae, no pierde todo.

**¿Por qué funciona la diversificación?**
Distintos activos no suelen caer al mismo tiempo ni por las mismas razones. Cuando la bolsa cae, los bonos suelen subir. Cuando las acciones tecnológicas bajan, las de utilities pueden mantenerse.

**Tipos de diversificación:**

1. **Por activos:** acciones, bonos, inmuebles, oro, cash
2. **Por geografía:** Europa, EE.UU., mercados emergentes
3. **Por sectores:** tecnología, salud, energía, consumo...
4. **Por tiempo (DCA):** invertir la misma cantidad cada mes en lugar de todo de golpe

**Ejemplo de cartera diversificada básica:**
- 70% ETF mundial (todas las regiones)
- 20% ETF de bonos
- 10% efectivo o cuenta remunerada

**La correlación:**
El concepto clave es la correlación. Si dos activos siempre suben y bajan juntos (correlación alta), no diversificas. Lo ideal es combinar activos con baja correlación entre sí.

**Límite de la diversificación:**
La diversificación elimina el riesgo específico (que una empresa quiebre) pero no el riesgo de mercado (una crisis global que afecte a todo).',
  'intermedio',
  '22222222-2222-2222-2222-222222222222',
  20,
  CURRENT_DATE - INTERVAL '9 days'
);

INSERT INTO questions (challenge_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation, order_num) VALUES
('0000000a-0000-0000-0000-00000000000a',
 '¿Qué tipo de riesgo NO elimina la diversificación?',
 'Que una empresa específica quiebre',
 'El riesgo de mercado global (crisis que afecta a todo)',
 'El riesgo sectorial',
 'El riesgo de divisas',
 'b',
 'La diversificación elimina el riesgo específico de cada empresa o sector, pero no puede evitar el riesgo sistémico: una crisis global que hunde todos los mercados a la vez.',
 1),
('0000000a-0000-0000-0000-00000000000a',
 '¿Qué es el DCA (Dollar Cost Averaging)?',
 'Comprar solo cuando la bolsa está en máximos',
 'Invertir una cantidad fija de forma periódica, independientemente del precio',
 'Vender todos los activos en enero',
 'Invertir solo en dólares americanos',
 'b',
 'El DCA consiste en invertir la misma cantidad cada mes. Cuando los precios son bajos, compras más participaciones; cuando son altos, compras menos. Reduce el riesgo de invertir todo en el momento equivocado.',
 2),
('0000000a-0000-0000-0000-00000000000a',
 'En una cartera diversificada, ¿qué significa que dos activos tienen baja correlación?',
 'Que ambos siempre suben juntos',
 'Que ambos siempre bajan juntos',
 'Que no se mueven necesariamente en la misma dirección',
 'Que son del mismo sector',
 'c',
 'La baja correlación significa que los activos se comportan de forma independiente. Cuando uno baja, el otro puede subir o mantenerse, reduciendo la volatilidad total de la cartera.',
 3);


-- =============================================
-- RETO 11 — Tarjetas de crédito
-- =============================================
INSERT INTO challenges (id, title, description, content, difficulty, category_id, xp_reward, scheduled_date)
VALUES (
  '0000000b-0000-0000-0000-00000000000b',
  'Tarjeta de crédito: aliada o trampa',
  'Usada bien es una herramienta poderosa. Usada mal puede arruinarte. Aprende la diferencia.',
  'Una tarjeta de crédito te permite comprar ahora y pagar después. El banco te presta el dinero temporalmente.

**Tarjeta de débito vs crédito:**
- Débito: descuenta el dinero de tu cuenta al instante
- Crédito: acumulas las compras y las pagas a fin de mes (o en cuotas)

**El pago a fin de mes (modalidad correcta):**
Si pagas el total de la deuda cada mes, la tarjeta de crédito es GRATIS y te da ventajas:
- Seguros de viaje
- Puntos/millas canjeables
- Protección en compras online
- Hasta 30-60 días de financiación sin coste

**El pago a plazos (trampa):**
Si eliges pagar en cuotas o solo el mínimo, los intereses son brutales: entre el 20% y el 30% TAE.
Ejemplo: 1.000€ pagando solo el mínimo mensual → tardas años en pagarlo y acabas pagando el doble.

**La modalidad revolving (la más peligrosa):**
Se establece una cuota fija mensual pequeña. Los intereses se acumulan sobre el saldo pendiente. Es prácticamente imposible saldar la deuda si solo pagas el mínimo.

**Reglas de oro:**
1. Paga siempre el total a fin de mes
2. Nunca uses más crédito del que puedes pagar
3. Nunca elijas la modalidad revolving
4. Usa la tarjeta como herramienta, no como extensión de tu sueldo',
  'basico',
  '33333333-3333-3333-3333-333333333333',
  15,
  CURRENT_DATE - INTERVAL '10 days'
);

INSERT INTO questions (challenge_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation, order_num) VALUES
('0000000b-0000-0000-0000-00000000000b',
 '¿Cómo se usa correctamente una tarjeta de crédito para no pagar intereses?',
 'Pagando solo el mínimo cada mes',
 'Pagando el saldo total a fin de mes',
 'Usando la modalidad revolving',
 'No hay forma de evitar los intereses',
 'b',
 'Si pagas el saldo completo cada mes antes de la fecha límite, no pagas ningún interés. La tarjeta de crédito se convierte en una herramienta gratuita con beneficios.',
 1),
('0000000b-0000-0000-0000-00000000000b',
 '¿Qué TAE suelen tener las tarjetas de crédito cuando se paga a plazos?',
 'Entre el 1% y el 3%',
 'Entre el 5% y el 8%',
 'Entre el 20% y el 30%',
 'No tienen intereses nunca',
 'c',
 'Los intereses de las tarjetas de crédito en modalidad revolving o a plazos se sitúan entre el 20% y el 30% TAE, mucho más caro que cualquier otro préstamo convencional.',
 2),
('0000000b-0000-0000-0000-00000000000b',
 '¿Qué característica hace especialmente peligrosa la modalidad revolving?',
 'Que no permite compras online',
 'Que tiene una cuota mínima muy baja que apenas cubre los intereses, haciendo casi imposible saldar la deuda',
 'Que caduca cada mes',
 'Que solo funciona en España',
 'b',
 'En la modalidad revolving, la cuota mínima es tan baja que apenas cubre los intereses. El saldo apenas se reduce y la deuda puede durar años, pagando el doble o el triple del importe original.',
 3);


-- =============================================
-- RETO 12 — Bolsa para principiantes
-- =============================================
INSERT INTO challenges (id, title, description, content, difficulty, category_id, xp_reward, scheduled_date)
VALUES (
  '0000000c-0000-0000-0000-00000000000c',
  '¿Cómo funciona la bolsa?',
  'Desmontamos los mitos sobre la bolsa. No es un casino: es el motor del crecimiento a largo plazo.',
  'La bolsa (o mercado de valores) es el lugar donde se compran y venden acciones de empresas. Cuando compras una acción, te conviertes en propietario de una pequeña parte de esa empresa.

**¿Por qué sube y baja la bolsa?**
Los precios reflejan las expectativas de los inversores sobre el futuro de las empresas y la economía. Si una empresa publica buenos resultados, su acción sube. Si hay una crisis, los inversores venden por miedo y los precios caen.

**Rentabilidad histórica:**
- Bolsa mundial (MSCI World): ~9-10% anual de media a largo plazo
- S&P 500 (EE.UU.): ~10-11% anual de media histórica
- Incluye dividendos y reinversión

**El riesgo a corto plazo:**
La bolsa puede caer un 20%, 30% o incluso 50% en crisis. Pero históricamente siempre ha recuperado y superado los máximos anteriores.
- Crisis de 2008: cayó ~50%, recuperó en 5 años
- Covid 2020: cayó ~35%, recuperó en 6 meses

**El error más común:**
Vender cuando la bolsa cae por pánico. El inversor inteligente aprovecha las caídas para comprar más barato.

**¿Cómo empezar?**
1. Elige un bróker (DeGiro, Openbroker...)
2. Compra ETFs diversificados (no acciones individuales)
3. Invierte a largo plazo (mínimo 5-10 años)
4. Ignora las fluctuaciones diarias',
  'basico',
  '22222222-2222-2222-2222-222222222222',
  15,
  CURRENT_DATE - INTERVAL '11 days'
);

INSERT INTO questions (challenge_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation, order_num) VALUES
('0000000c-0000-0000-0000-00000000000c',
 '¿Qué rentabilidad media anual ha dado históricamente el S&P 500?',
 'Entre el 1% y el 2%',
 'Entre el 10% y el 11%',
 'Entre el 30% y el 40%',
 'Siempre pierde dinero',
 'b',
 'El S&P 500 ha dado históricamente una rentabilidad media del 10-11% anual incluyendo dividendos, convirtiéndolo en uno de los mejores vehículos de inversión a largo plazo.',
 1),
('0000000c-0000-0000-0000-00000000000c',
 '¿Qué es lo más recomendable hacer cuando la bolsa cae mucho?',
 'Vender todo inmediatamente para no perder más',
 'No hacer nada o incluso comprar más si es posible',
 'Cambiar todo a criptomonedas',
 'Sacar el dinero en efectivo',
 'b',
 'Históricamente, vender en pánico es el error más costoso. Las caídas son temporales; los inversores que mantienen (o compran más) durante las crisis son los que más se benefician de la recuperación.',
 2),
('0000000c-0000-0000-0000-00000000000c',
 'Cuando compras una acción de una empresa, ¿qué obtienes?',
 'Un préstamo garantizado',
 'Una parte de la propiedad de esa empresa',
 'Un depósito a plazo fijo',
 'Un seguro de vida',
 'b',
 'Una acción representa una participación en la propiedad de la empresa. Como accionista tienes derecho a parte de los beneficios (dividendos) y a votar en decisiones importantes.',
 3);


-- =============================================
-- RETO 13 — Regla del 50/30/20
-- =============================================
INSERT INTO challenges (id, title, description, content, difficulty, category_id, xp_reward, scheduled_date)
VALUES (
  '0000000d-0000-0000-0000-00000000000d',
  'La regla del 50/30/20',
  'El método de presupuesto más sencillo y efectivo. Ordena tus finanzas en 5 minutos.',
  'La regla del 50/30/20 es un sistema de presupuesto personal que divide tus ingresos netos en tres categorías:

**50% — Necesidades:**
Gastos esenciales que no puedes eliminar:
- Alquiler o hipoteca
- Supermercado
- Suministros (luz, agua, gas)
- Seguro médico
- Transporte básico

**30% — Deseos:**
Gastos no esenciales que mejoran tu calidad de vida:
- Salir a cenar
- Suscripciones (Netflix, Spotify)
- Ropa no esencial
- Viajes y ocio
- Hobbies

**20% — Ahorro e inversión:**
Tu futuro financiero:
- Fondo de emergencia (primero)
- Ahorro para objetivos
- Inversión a largo plazo
- Pago extra de deudas

**Ejemplo práctico con sueldo neto de 1.800€:**
- Necesidades (50%): 900€
- Deseos (30%): 540€
- Ahorro/inversión (20%): 360€

**¿Qué pasa si no llego al 20%?**
Empieza por donde puedas: 5% ya es mejor que 0%. Lo importante es crear el hábito y aumentarlo progresivamente.

**Adaptación según tu situación:**
Si vives en una ciudad cara, las necesidades pueden superar el 50%. En ese caso ajusta el porcentaje de deseos antes que el de ahorro.',
  'basico',
  '11111111-1111-1111-1111-111111111111',
  15,
  CURRENT_DATE + INTERVAL '1 day'
);

INSERT INTO questions (challenge_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation, order_num) VALUES
('0000000d-0000-0000-0000-00000000000d',
 'Según la regla 50/30/20, ¿qué porcentaje se destina al ahorro e inversión?',
 '50%',
 '30%',
 '20%',
 '10%',
 'c',
 'El 20% de tus ingresos netos debe ir a ahorro e inversión: fondo de emergencia, objetivos financieros y inversión a largo plazo.',
 1),
('0000000d-0000-0000-0000-00000000000d',
 'Con un sueldo neto de 2.000€, ¿cuánto deberías dedicar a "deseos" según la regla 50/30/20?',
 '1.000€',
 '400€',
 '600€',
 '200€',
 'c',
 '2.000€ × 30% = 600€ para deseos: ocio, salir a cenar, suscripciones, hobbies...',
 2),
('0000000d-0000-0000-0000-00000000000d',
 'Según la regla 50/30/20, ¿el alquiler de tu piso en qué categoría entra?',
 'Deseos (30%)',
 'Ahorro (20%)',
 'Necesidades (50%)',
 'No entra en ninguna',
 'c',
 'El alquiler es una necesidad básica que forma parte del bloque del 50%. Junto con suministros, alimentación y transporte esencial.',
 3);


-- =============================================
-- RETO 14 — Fondos indexados
-- =============================================
INSERT INTO challenges (id, title, description, content, difficulty, category_id, xp_reward, scheduled_date)
VALUES (
  '0000000e-0000-0000-0000-00000000000e',
  'Fondos indexados: invierte como los mejores',
  'La estrategia de inversión con más evidencia científica detrás. Simple, barata y efectiva.',
  'Un fondo indexado es un fondo de inversión que replica automáticamente un índice bursátil (como el MSCI World o el S&P 500) sin que un gestor humano decida qué comprar o vender.

**Gestión activa vs gestión pasiva:**

Gestión activa: un equipo de analistas selecciona las acciones intentando batir al mercado. Comisiones: 1-2% anual.

Gestión pasiva (fondos indexados): replica el índice automáticamente. Comisiones: 0,05%-0,20% anual.

**¿Cuál funciona mejor?**
El 90% de los fondos de gestión activa no baten al índice de referencia a 10 años. Es estadísticamente muy difícil batir al mercado de forma consistente.

**El impacto de las comisiones:**
Diferencia de 1% anual en comisiones sobre 10.000€ durante 30 años al 7%:
- Con 0,1% de comisión → ~73.500€
- Con 1,1% de comisión → ~57.000€
- Diferencia: ¡16.500€!

**Fondos indexados populares en España:**
- Vanguard Global Stock Index Fund
- Amundi IS MSCI World
- iShares Core MSCI World

**¿Dónde contratar?**
Myinvestor, Indexa Capital, DeGiro, Interactive Brokers. Algunos sin mínimo de inversión.',
  'intermedio',
  '55555555-5555-5555-5555-555555555555',
  20,
  CURRENT_DATE + INTERVAL '2 days'
);

INSERT INTO questions (challenge_id, question, option_a, option_b, option_c, option_d, correct_answer, explanation, order_num) VALUES
('0000000e-0000-0000-0000-00000000000e',
 '¿Qué porcentaje de fondos de gestión activa logra batir a su índice de referencia a 10 años?',
 'El 90%',
 'El 50%',
 'Solo el 10% aproximadamente',
 'El 100%',
 'c',
 'Estudios reiterados muestran que aproximadamente el 90% de los fondos activos no logran superar a su índice de referencia a largo plazo, después de descontar comisiones.',
 1),
('0000000e-0000-0000-0000-00000000000e',
 '¿Cuál es la principal ventaja de los fondos indexados frente a los fondos activos?',
 'Siempre dan más rentabilidad',
 'Sus comisiones son mucho más bajas, lo que mejora la rentabilidad neta',
 'Están garantizados por el Estado',
 'No tienen ningún riesgo',
 'b',
 'Las comisiones de los fondos indexados son 10-20 veces menores que los activos. A largo plazo, esa diferencia compuesta puede suponer decenas de miles de euros.',
 2),
('0000000e-0000-0000-0000-00000000000e',
 'Si un fondo indexado cobra 0,1% y uno activo cobra 1,1%, ¿cuál es la diferencia en 30 años sobre 10.000€?',
 'Apenas 100€',
 'Unos 1.000€',
 'Aproximadamente 16.500€',
 'No hay diferencia',
 'c',
 'El impacto de las comisiones compuesto en 30 años es enorme. Una diferencia de 1% anual sobre 10.000€ puede significar más de 16.000€ de diferencia en el resultado final.',
 3);
