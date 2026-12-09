import { contactoEmail } from "@/components/PieDePagina";
import AvisoEducativo from "@/components/AvisoEducativo";

export default function PrivacidadPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-8 space-y-4" style={{ color: "var(--text-secondary)" }}>
      <h1 className="font-display font-bold text-2xl" style={{ color: "var(--text-main)" }}>Privacidad y uso</h1>
      <p>FinStreak es la app del curso «Finanzas para Empezar» de Arquitectura Financiera, pensada para jóvenes de 16 a 28 años.</p>
      <h2 className="font-bold" style={{ color: "var(--text-main)" }}>Qué datos guardamos</h2>
      <ul className="list-disc pl-6 space-y-1">
        <li>Tu email y contraseña (para entrar), un nombre o apodo y un nombre de usuario.</li>
        <li>Tu progreso: XP, racha y lecciones completadas.</li>
      </ul>
      <p>No te pedimos datos bancarios, DNI, dirección ni teléfono. <strong>No escribas datos personales sensibles</strong> en ningún campo ni en las calculadoras: los cálculos se hacen en tu navegador y no se guardan.</p>
      <h2 className="font-bold" style={{ color: "var(--text-main)" }}>Newsletter (con consentimiento)</h2>
      <ul className="list-disc pl-6 space-y-1">
        <li><strong>Finalidad:</strong> enviarte la newsletter semanal de los jueves (resumen económico y una píldora para aprender).</li>
        <li><strong>Base legal:</strong> tu consentimiento expreso. La casilla del registro viene sin marcar y es opcional; usar la app no depende de ella.</li>
        <li><strong>Encargado del tratamiento:</strong> MailerLite (UAB MailerLite, Lituania, UE), que enviará los correos con tu email y tu nombre.</li>
        <li><strong>Sin cuenta:</strong> también puedes apuntarte en la página /newsletter. Ahí solo guardamos tu email, el nombre si lo das, la fecha y la versión del texto que aceptaste.</li>
        <li><strong>Prueba del consentimiento:</strong> guardamos la fecha y la versión del texto que aceptaste.</li>
        <li><strong>Baja:</strong> cuando quieras, con el interruptor de tu perfil o con el enlace de baja de cada correo. Retirar el consentimiento no afecta a lo anterior.</li>
      </ul>
      <p>Además, al crear la cuenta recibes un correo de confirmación y bienvenida, necesario para el servicio.</p>
      <h2 className="font-bold" style={{ color: "var(--text-main)" }}>Edad</h2>
      <p>Para registrarte debes tener al menos 14 años (edad mínima de consentimiento en España, art. 7 LOPDGDD). El curso está pensado desde los 16.</p>
      <h2 className="font-bold" style={{ color: "var(--text-main)" }}>Tus derechos</h2>
      <p>Puedes pedir acceso, corrección o borrado de tus datos escribiendo a Arquitectura Financiera{contactoEmail() ? <> a <a className="underline text-accent" href={`mailto:${contactoEmail()}`}>{contactoEmail()}</a></> : null}.</p>
      <AvisoEducativo />
    </div>
  );
}
