"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** Selector de meta diaria (1, 2 o 3 lecciones). Escribe en profiles.daily_goal (SQL aprendizaje-v2). */
export default function MetaDiaria({ inicial }: { inicial: number }) {
  const [meta, setMeta] = useState(inicial);
  const [msg, setMsg] = useState<string | null>(null);

  async function elegir(n: number) {
    const anterior = meta;
    setMeta(n);
    setMsg(null);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from("profiles").update({ daily_goal: n }).eq("id", user.id);
    if (error) {
      setMeta(anterior);
      setMsg("No se pudo guardar la meta. Inténtalo más tarde.");
    }
  }

  return (
    <div className="rounded-2xl p-5 border mb-8" style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
      <p className="font-semibold text-sm mb-1" style={{ color: "var(--text-main)" }}>Meta diaria</p>
      <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>Cuántas lecciones quieres hacer al día. Puedes cambiarla cuando quieras.</p>
      <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Meta diaria">
        {[1, 2, 3].map((n) => (
          <button key={n} role="radio" aria-checked={meta === n} onClick={() => elegir(n)}
            className={`py-2.5 rounded-xl border font-semibold text-sm ${meta === n ? "bg-accent-solid text-white border-transparent" : ""}`}
            style={meta === n ? undefined : { borderColor: "var(--border-light)", color: "var(--text-secondary)" }}>
            {n} {n === 1 ? "lección" : "lecciones"}
          </button>
        ))}
      </div>
      {msg && <p className="text-xs mt-2 text-red-500">{msg}</p>}
    </div>
  );
}
