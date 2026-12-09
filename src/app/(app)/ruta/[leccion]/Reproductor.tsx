"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Zap, Flame } from "lucide-react";
import AvisoEducativo from "@/components/AvisoEducativo";
import Motor from "@/components/curso/Motor";
import { createClient } from "@/lib/supabase/client";
import { completarLeccion, leerRacha } from "@/lib/curso/xp";
import { minutosReales } from "@/lib/curso/ejercicios";
import { leerEstado, registrarRespuestas, type EstadoAprendizaje } from "@/lib/curso/aprendizaje";
import type { Leccion } from "@/lib/curso/types";
import { useState } from "react";

interface Props {
  leccion: Leccion;
  yaCompletada: boolean;
  siguienteId: string | null;
}

export default function Reproductor({ leccion, yaCompletada, siguienteId }: Props) {
  const router = useRouter();
  const [fin, setFin] = useState<{ xp: number; repetida: boolean; racha: number | null; estado: EstadoAprendizaje | null } | null>(null);

  async function terminar(aciertos: number, _total: number, primera: Record<number, boolean>): Promise<string | null> {
    const supabase = createClient();
    // Cada fallo programa un repaso; no hay vidas ni penalización. Si el SQL v2 no está aplicado, se ignora.
    const items = Object.entries(primera).map(([i, ok]) => ({ l: leccion.id, i: Number(i), ok }));
    await registrarRespuestas(supabase, "leccion", items);
    const r = await completarLeccion(supabase, leccion.id, aciertos);
    if (r.error && !yaCompletada) {
      console.error("completar_leccion:", r.error);
      return "No se pudo guardar tu progreso. Revisa tu conexión y pulsa «Terminar lección» otra vez.";
    }
    const [racha, estado] = await Promise.all([leerRacha(supabase), leerEstado(supabase)]);
    setFin({ xp: r.error ? 0 : r.xp, repetida: yaCompletada, racha, estado });
    router.refresh();
    return null;
  }

  return (
    <Motor
      titulo={leccion.titulo}
      subtitulo={`~${minutosReales(leccion)} min · ${leccion.xp} XP`}
      xp={leccion.xp}
      bloques={leccion.bloques}
      volverHref="/ruta"
      onTerminar={terminar}
      final={(aciertos, total) => (
        <motion.div className="max-w-xl mx-auto px-4 py-12 text-center" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="w-20 h-20 rounded-full bg-accent-solid/15 flex items-center justify-center mx-auto mb-4">
            <Flame className="w-10 h-10 text-accent" />
          </div>
          <h1 className="font-display font-bold text-2xl mb-2" style={{ color: "var(--text-main)" }}>¡Lección completada!</h1>
          <p className="mb-4" style={{ color: "var(--text-secondary)" }}>{leccion.titulo}</p>
          <div className="grid grid-cols-3 gap-2 mb-8">
            <Dato etiqueta="A la primera" valor={total > 0 ? `${aciertos}/${total}` : "—"} />
            <Dato etiqueta="XP" valor={fin ? (fin.xp > 0 ? `+${fin.xp}` : fin.repetida ? "ya tenías" : "+0") : "…"} icono={<Zap className="w-4 h-4 fill-accent text-accent" />} />
            <Dato etiqueta="Racha" valor={fin?.racha != null ? `${fin.racha} ${fin.racha === 1 ? "día" : "días"}` : "—"} icono={<Flame className="w-4 h-4 text-accent" />} />
          </div>
          {fin?.estado && (
            <p className="text-sm mb-6 -mt-4" style={{ color: "var(--text-secondary)" }}>
              Meta de hoy: {Math.min(fin.estado.leccionesHoy, fin.estado.meta)} de {fin.estado.meta} {fin.estado.meta === 1 ? "lección" : "lecciones"}
              {fin.estado.leccionesHoy >= fin.estado.meta ? " · ¡cumplida!" : ""}
            </p>
          )}
          <div className="flex flex-col gap-3">
            {siguienteId && (
              <Link href={`/ruta/${siguienteId}`} className="bg-accent-solid hover:bg-accent-hover text-white font-bold py-3 rounded-xl">Siguiente lección</Link>
            )}
            <Link href="/repaso" className="py-3 rounded-xl border font-medium" style={{ borderColor: "var(--border-light)", color: "var(--text-secondary)" }}>Repasar lo aprendido</Link>
            <Link href="/ruta" className="py-3 rounded-xl border font-medium" style={{ borderColor: "var(--border-light)", color: "var(--text-secondary)" }}>Volver a la ruta</Link>
          </div>
          <div className="mt-8"><AvisoEducativo /></div>
        </motion.div>
      )}
    />
  );
}

function Dato({ etiqueta, valor, icono }: { etiqueta: string; valor: string; icono?: React.ReactNode }) {
  return (
    <div className="rounded-xl border p-3" style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
      <p className="font-bold text-lg flex items-center justify-center gap-1" style={{ color: "var(--text-main)" }}>{icono}{valor}</p>
      <p className="text-xs" style={{ color: "var(--text-muted)" }}>{etiqueta}</p>
    </div>
  );
}
