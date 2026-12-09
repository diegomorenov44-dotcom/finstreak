import { Fragment } from "react";

// Mini renderizador seguro (sin HTML crudo): ## títulos, listas, **negrita**, *cursiva*, `código`.
function inline(txt: string) {
  const partes = txt.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return partes.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**") && p.length > 4) return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (p.startsWith("`") && p.endsWith("`") && p.length > 2) return <code key={i} className="px-1 rounded text-[0.9em]" style={{ backgroundColor: "var(--subtle-bg)" }}>{p.slice(1, -1)}</code>;
    if (p.startsWith("*") && p.endsWith("*") && p.length > 2) return <em key={i}>{p.slice(1, -1)}</em>;
    return <Fragment key={i}>{p}</Fragment>;
  });
}

export default function Markdown({ md }: { md: string }) {
  const lineas = md.replace(/\r/g, "").split("\n");
  const out: React.ReactNode[] = [];
  let lista: { ord: boolean; items: string[] } | null = null;
  let parrafo: string[] = [];
  const cierraParrafo = () => {
    if (parrafo.length) out.push(<p key={out.length} className="leading-relaxed">{inline(parrafo.join(" "))}</p>);
    parrafo = [];
  };
  const cierraLista = () => {
    if (!lista) return;
    const Tag = lista.ord ? "ol" : "ul";
    out.push(
      <Tag key={out.length} className={`${lista.ord ? "list-decimal" : "list-disc"} pl-6 space-y-1`}>
        {lista.items.map((it, i) => <li key={i}>{inline(it)}</li>)}
      </Tag>,
    );
    lista = null;
  };
  for (const raw of lineas) {
    const l = raw.trim();
    const h = /^(#{1,4})\s+(.*)$/.exec(l);
    const ul = /^[-*]\s+(.*)$/.exec(l);
    const ol = /^\d+[.)]\s+(.*)$/.exec(l);
    if (!l) { cierraParrafo(); cierraLista(); continue; }
    if (h) {
      cierraParrafo(); cierraLista();
      out.push(<h4 key={out.length} className="font-display font-bold text-lg mt-2">{inline(h[2])}</h4>);
    } else if (ul || ol) {
      cierraParrafo();
      const ord = !!ol;
      if (!lista || lista.ord !== ord) { cierraLista(); lista = { ord, items: [] }; }
      lista.items.push((ul ?? ol)![1]);
    } else {
      cierraLista();
      parrafo.push(l);
    }
  }
  cierraParrafo(); cierraLista();
  return <div className="space-y-3" style={{ color: "var(--text-main)" }}>{out}</div>;
}
