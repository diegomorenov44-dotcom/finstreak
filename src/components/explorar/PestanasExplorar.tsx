import Link from "next/link";

/** Selector Noticias / Vídeos. Servidor puro: `actual` lo pasa cada página. */
export default function PestanasExplorar({ actual }: { actual: "noticias" | "videos" }) {
  const items = [
    { id: "noticias", href: "/noticias", label: "Noticias" },
    { id: "videos", href: "/videos", label: "Vídeos" },
  ] as const;
  return (
    <nav aria-label="Explorar" className="flex gap-1 p-1 rounded-xl w-fit" style={{ backgroundColor: "var(--subtle-bg)" }}>
      {items.map((i) => (
        <Link
          key={i.id}
          href={i.href}
          aria-current={i.id === actual ? "page" : undefined}
          className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors ${i.id === actual ? "bg-accent-solid text-white" : ""}`}
          style={i.id === actual ? undefined : { color: "var(--text-secondary)" }}
        >
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
