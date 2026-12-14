"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Download, Link2, Check } from "lucide-react";

/** Barra de acciones del diploma (no se imprime). */
export default function Barra({ urlVerificacion }: { urlVerificacion: string | null }) {
  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    if (!urlVerificacion) return;
    await navigator.clipboard.writeText(urlVerificacion);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };
  return (
    <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-6">
      <Link href="/ruta" className="flex items-center gap-1.5 text-sm font-semibold text-gold"><ArrowLeft className="w-4 h-4" />Volver a la ruta</Link>
      <div className="flex flex-wrap gap-2">
        {urlVerificacion && (
          <button onClick={copiar} className="flex items-center gap-1.5 rounded-xl border border-gold/60 px-4 py-2 text-sm font-semibold text-gold">
            {copiado ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}{copiado ? "Enlace copiado" : "Copiar enlace de verificación"}
          </button>
        )}
        <button onClick={() => window.print()} className="flex items-center gap-1.5 rounded-xl bg-gold px-4 py-2 text-sm font-bold text-ink">
          <Download className="w-4 h-4" />Descargar en PDF
        </button>
      </div>
    </div>
  );
}
