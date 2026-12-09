"use client";

import { useState } from "react";
import Link from "next/link";
import { Flame, Zap } from "lucide-react";
import Motor from "@/components/curso/Motor";
import { createClient } from "@/lib/supabase/client";
import { registrarRespuestas } from "@/lib/curso/aprendizaje";
import type { Bloque } from "@/lib/curso/types";

export interface ItemRepaso {
  lessonId: string;
  /** Índice del bloque dentro de su lección. */
  idx: number;
  bloque: Bloque;
  /** Estaba programado para hoy o antes. */
  vencido: boolean;
}

export default function Repaso({ items, nVencidos }: { items: ItemRepaso[]; nVencidos: number }) {
  const [xp, setXp] = useState<number | null>(null);
  const bloques = items.map((x) => x.bloque);

  async function terminar(_aciertos: number, _total: number, primera: Record<number, boolean>): Promise<string | null> {
    const resp = Object.entries(primera).map(([k, ok]) => ({ l: items[Number(k)].lessonId, i: items[Number(k)].idx, ok }));
    // Si el SQL v2 aún no está aplicado devuelve null: el repaso termina igual, sin XP.
    setXp(await registrarRespuestas(createClient(), "repaso", resp));
    return null;
  }

  return (
    <Motor
      titulo="Repaso"
      subtitulo={nVencidos > 0
        ? `${nVencidos} ${nVencidos === 1 ? "ejercicio toca" : "ejercicios tocan"} hoy, más ${items.length - nVencidos} de refuerzo`
        : `${items.length} ejercicios de lecciones que ya completaste`}
      bloques={bloques}
      volverHref="/ruta"
      etiquetaFinal="Terminar repaso"
      onTerminar={terminar}
      final={(aciertos, total) => (
        <div className="max-w-xl mx-auto px-4 py-12 text-center">
          <div className="w-20 h-20 rounded-full bg-accent-solid/15 flex items-center justify-center mx-auto mb-4">
            <Flame className="w-10 h-10 text-accent" />
          </div>
          <h1 className="font-display font-bold text-2xl mb-2" style={{ color: "var(--text-main)" }}>¡Repaso terminado!</h1>
          <p className="mb-2" style={{ color: "var(--text-secondary)" }}>{aciertos} de {total} acertados a la primera.</p>
          {total - aciertos > 0 && (
            <p className="text-sm mb-2" style={{ color: "var(--text-muted)" }}>Lo que costó volverá a salir en tu repaso para que se afiance.</p>
          )}
          {xp !== null && xp > 0 && (
            <p className="mb-6 flex items-center justify-center gap-1 font-semibold text-accent"><Zap className="w-4 h-4 fill-accent" />+{xp} XP</p>
          )}
          <div className="flex flex-col gap-3 mt-6">
            <button onClick={() => window.location.reload()} className="bg-accent-solid hover:bg-accent-hover text-white font-bold py-3 rounded-xl">Otra ronda</button>
            <Link href="/ruta" className="py-3 rounded-xl border font-medium" style={{ borderColor: "var(--border-light)", color: "var(--text-secondary)" }}>Volver a la ruta</Link>
          </div>
        </div>
      )}
    />
  );
}
