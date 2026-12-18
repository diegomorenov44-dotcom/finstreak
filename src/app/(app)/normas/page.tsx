import Link from "next/link";

export const metadata = { title: "Normas del muro de logros · FinStreak" };

// Normas de contenido generado por usuarios (exigidas por Google Play para apps con publicaciones de usuarios).
export default function NormasPage() {
  const h2 = "font-bold";
  return (
    <div className="max-w-xl mx-auto px-4 py-8 space-y-4" style={{ color: "var(--text-secondary)" }}>
      <h1 className="font-display font-bold text-2xl" style={{ color: "var(--text-main)" }}>Normas del muro de logros</h1>
      <p>El muro sirve para celebrar lo que consigues con tu dinero y animar a tus amigos. Solo lo ven tus amigos aceptados.</p>

      <h2 className={h2} style={{ color: "var(--text-main)" }}>Qué sí</h2>
      <ul className="list-disc pl-6 space-y-1">
        <li>Rachas, módulos terminados, retos y objetivos que hayas cumplido.</li>
        <li>Contar cómo lo has hecho o qué te ha costado.</li>
        <li>Fotos de algo que represente tu logro: tu hucha, una libreta de gastos, tu diploma, un paisaje del viaje que pagaste ahorrando.</li>
      </ul>

      <h2 className={h2} style={{ color: "var(--text-main)" }}>Qué no</h2>
      <ul className="list-disc pl-6 space-y-1">
        <li><strong>Datos personales:</strong> ni caras (tuya o de otros), ni tu casa, tu colegio o lugares que digan dónde vives, ni documentos (DNI, nóminas, contratos).</li>
        <li><strong>Datos de tus cuentas:</strong> ni extractos, ni saldos, ni números de tarjeta o de cuenta, ni capturas de tu banco o tu bróker.</li>
        <li>Insultos, burlas, acoso, contenido sexual, violento o ilegal.</li>
        <li>Publicidad, enlaces a productos o «oportunidades» de inversión.</li>
      </ul>

      <h2 className={h2} style={{ color: "var(--text-main)" }}>Cómo lo cuidamos</h2>
      <ul className="list-disc pl-6 space-y-1">
        <li>Las fotos no las ve nadie más hasta que las revisamos. Si no cumplen las normas, no se publican (el logro sí).</li>
        <li>La app reduce las fotos y les quita la información oculta (como la ubicación GPS) antes de subirlas.</li>
        <li>No hay comentarios: solo reacciones de ánimo.</li>
        <li>Puedes <strong>denunciar</strong> un logro o <strong>bloquear</strong> a una persona desde el menú «…» de cada logro. Si dos personas denuncian un logro, se oculta hasta que lo revisemos.</li>
        <li>Quien incumpla las normas de forma repetida puede perder el acceso al muro o la cuenta.</li>
      </ul>

      <p>¿Algo te preocupa? Escríbenos (ver <Link href="/privacidad" className="underline">Privacidad</Link>). Puedes borrar tus logros cuando quieras, y si borras tu cuenta se borra todo, fotos incluidas.</p>
    </div>
  );
}
