"use client";

import Link from "next/link";
import { Flame } from "lucide-react";
import Motor from "@/components/curso/Motor";
import type { Bloque } from "@/lib/curso/types";

export default function Repaso({ bloques }: { bloques: Bloque[] }) {
  return (
    <Motor
      titulo="Repaso"
      subtitulo={`${bloques.length} ejercicios de lecciones que ya completaste`}
      bloques={bloques}
      volverHref="/ruta"
      etiquetaFinal="Terminar repaso"
      onTerminar={async () => null}
      final={(aciertos, total) => (
        <div className="max-w-xl mx-auto px-4 py-12 text-center">
          <div className="w-20 h-20 rounded-full bg-accent-solid/15 flex items-center justify-center mx-auto mb-4">
            <Flame className="w-10 h-10 text-accent" />
          </div>
          <h1 className="font-display font-bold text-2xl mb-2" style={{ color: "var(--text-main)" }}>¡Repaso terminado!</h1>
          <p className="mb-8" style={{ color: "var(--text-secondary)" }}>{aciertos} de {total} acertados a la primera.</p>
          <div className="flex flex-col gap-3">
            <button onClick={() => window.location.reload()} className="bg-accent-solid hover:bg-accent-hover text-white font-bold py-3 rounded-xl">Otra ronda</button>
            <Link href="/ruta" className="py-3 rounded-xl border font-medium" style={{ borderColor: "var(--border-light)", color: "var(--text-secondary)" }}>Volver a la ruta</Link>
          </div>
        </div>
      )}
    />
  );
}
