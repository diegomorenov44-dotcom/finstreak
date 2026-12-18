"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { MOTIVOS, TIPOS, type Logro } from "@/lib/logros";

export interface ItemModeracion extends Logro {
  username: string;
  fotoUrl: string | null;
  motivos: string[];
}

const nombreMotivo = (id: string) => MOTIVOS.find((m) => m.id === id)?.nombre ?? id;

export default function Moderacion({ pendientes, denunciados }: { pendientes: ItemModeracion[]; denunciados: ItemModeracion[] }) {
  const router = useRouter();
  const [hechos, setHechos] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  async function actuar(id: string, cambios: Partial<Logro>, resolver = false) {
    setError(null);
    const supabase = createClient();
    const { error: err } = await supabase.from("logros").update(cambios).eq("id", id);
    if (err) return setError("No se pudo guardar: " + err.message);
    if (resolver) await supabase.from("denuncias").update({ resuelta: true }).eq("logro_id", id);
    setHechos((s) => new Set([...s, id]));
    router.refresh();
  }

  async function borrar(l: ItemModeracion) {
    if (!confirm("¿Borrar este logro y su foto?")) return;
    const supabase = createClient();
    if (l.foto_path) await supabase.storage.from("logros").remove([l.foto_path]);
    const { error: err } = await supabase.from("logros").delete().eq("id", l.id);
    if (err) return setError("No se pudo borrar: " + err.message);
    setHechos((s) => new Set([...s, l.id]));
  }

  const fila = (l: ItemModeracion, modo: "foto" | "denuncia") => (
    <li key={`${modo}-${l.id}`} className={`bg-white rounded-2xl border border-gray-200 p-4 flex gap-4 ${hechos.has(l.id) ? "opacity-40" : ""}`}>
      {l.fotoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- enlace firmado temporal
        <a href={l.fotoUrl} target="_blank" rel="noreferrer"><img src={l.fotoUrl} alt="" className="w-40 h-40 object-cover rounded-xl" /></a>
      ) : (
        <div className="w-40 h-40 rounded-xl bg-gray-100 flex items-center justify-center text-xs text-gray-400">Sin foto</div>
      )}
      <div className="flex-1 min-w-0 text-sm">
        <p className="text-gray-500">@{l.username} · {TIPOS[l.tipo].emoji} {TIPOS[l.tipo].nombre} · {new Date(l.created_at).toLocaleString("es-ES")}</p>
        <p className="font-semibold text-gray-900 mt-1">{l.titulo}</p>
        {l.texto && <p className="text-gray-700 mt-1 whitespace-pre-line">{l.texto}</p>}
        {modo === "denuncia" && (
          <p className="text-red-600 mt-2">Denuncias ({l.motivos.length}): {l.motivos.map(nombreMotivo).join(" · ")}{l.oculto ? " · oculto" : ""}</p>
        )}
        {!hechos.has(l.id) && (
          <div className="flex flex-wrap gap-2 mt-3">
            {modo === "foto" ? (
              <>
                <button onClick={() => actuar(l.id, { foto_estado: "aprobada" })} className="rounded-lg bg-green-600 text-white px-3 py-1.5 font-semibold">Aprobar foto</button>
                <button onClick={() => actuar(l.id, { foto_estado: "rechazada" })} className="rounded-lg bg-gray-800 text-white px-3 py-1.5 font-semibold">Rechazar foto</button>
              </>
            ) : (
              <>
                <button onClick={() => actuar(l.id, { oculto: false }, true)} className="rounded-lg bg-green-600 text-white px-3 py-1.5 font-semibold">Está bien: mostrar</button>
                <button onClick={() => actuar(l.id, { oculto: true }, true)} className="rounded-lg bg-gray-800 text-white px-3 py-1.5 font-semibold">Ocultar</button>
                {l.foto_path && (
                  <button onClick={() => actuar(l.id, { foto_estado: "rechazada" }, true)} className="rounded-lg bg-gray-500 text-white px-3 py-1.5 font-semibold">Quitar solo la foto</button>
                )}
              </>
            )}
            <button onClick={() => borrar(l)} className="rounded-lg border border-red-300 text-red-600 px-3 py-1.5 font-semibold">Borrar</button>
          </div>
        )}
      </div>
    </li>
  );

  return (
    <div className="space-y-10">
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <section>
        <h2 className="font-bold text-gray-900 mb-3">Fotos pendientes ({pendientes.length})</h2>
        {pendientes.length === 0 ? <p className="text-sm text-gray-500">No hay fotos por revisar.</p> : <ul className="space-y-3">{pendientes.map((l) => fila(l, "foto"))}</ul>}
      </section>
      <section>
        <h2 className="font-bold text-gray-900 mb-3">Logros denunciados ({denunciados.length})</h2>
        {denunciados.length === 0 ? <p className="text-sm text-gray-500">No hay denuncias abiertas.</p> : <ul className="space-y-3">{denunciados.map((l) => fila(l, "denuncia"))}</ul>}
      </section>
    </div>
  );
}
