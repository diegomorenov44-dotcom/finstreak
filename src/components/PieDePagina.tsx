import Link from "next/link";

/** Correo de contacto: vacío hasta que exista. Si está vacío no se muestra el enlace. */
export function contactoEmail(): string {
  return (process.env.NEXT_PUBLIC_CONTACTO_EMAIL ?? "").trim();
}

export default function PieDePagina({ oscuro }: { oscuro?: boolean }) {
  const email = contactoEmail();
  const estilo = oscuro ? { color: "#9ca3af" } : { color: "var(--text-muted)" };
  return (
    <footer className="text-center text-xs py-6 px-4 space-y-1" style={estilo}>
      <p>
        Curso «Finanzas para Empezar» de <strong>Arquitectura Financiera</strong>{" "}
        (<a href="https://www.instagram.com/arquitectura_financieralife" target="_blank" rel="noopener noreferrer" className="underline">@arquitectura_financieralife</a>)
      </p>
      <p>
        Educación, no asesoramiento financiero ·{" "}
        <Link href="/privacidad" className="underline">Privacidad</Link>
        {email && <> · <a href={`mailto:${email}`} className="underline">{email}</a></>}
      </p>
    </footer>
  );
}
