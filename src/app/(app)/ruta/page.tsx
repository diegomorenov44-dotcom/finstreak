import { Fragment } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Check, Lock, Play, Zap, BookOpen, Dumbbell, Flag, Briefcase, RotateCcw, Rocket, Award } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { aplanar, cargarCurso } from "@/lib/curso/loader";
import { minutosReales } from "@/lib/curso/ejercicios";
import { estados } from "@/lib/curso/progreso";
import { fechaModuloCompleto, type FilaProgreso } from "@/lib/curso/diploma";
import AvisoEducativo from "@/components/AvisoEducativo";
import ProgresoDiario from "@/components/ProgresoDiario";
import { leerEstado, LECCIONES_POR_NODO } from "@/lib/curso/aprendizaje";
import { destinosSalto, saltosPorNivel } from "@/lib/curso/salto";
import type { LeccionPlana, TipoLeccion } from "@/lib/curso/types";

const ICONO: Record<TipoLeccion, typeof BookOpen> = { leccion: BookOpen, practica: Dumbbell, reto: Flag, caso: Briefcase };
const NIVEL = { basico: "Básico", intermedio: "Intermedio", avanzado: "Avanzado" } as const;

export default async function RutaPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const curso = await cargarCurso();
  if (!curso || curso.modulos.length === 0) {
    return <div className="max-w-xl mx-auto px-4 py-10" style={{ color: "var(--text-secondary)" }}>El curso todavía no tiene contenido.</div>;
  }

  const { data: filas } = await supabase.from("lesson_progress").select("lesson_id, completed_at, convalidada").eq("user_id", user.id);
  const hechas = new Set((filas ?? []).map((f) => f.lesson_id as string));
  const plana = aplanar(curso);
  const est = estados(plana, hechas);
  const estado = await leerEstado(supabase);
  const posGlobal = new Map(plana.map((l, i) => [l.id, i]));
  const destinos = destinosSalto(curso, plana, hechas);
  const saltables = new Set(destinos.map((d) => d.moduloId));
  const sugeridos = hechas.size < 10 ? saltosPorNivel(destinos).filter((d) => d.nivel !== "basico") : [];
  const pct = plana.length ? Math.round((hechas.size / plana.length) * 100) : 0;
  const conDiploma = new Set(curso.modulos.filter((m) => fechaModuloCompleto(m, (filas ?? []) as FilaProgreso[])).map((m) => m.id));

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="font-display font-bold text-2xl" style={{ color: "var(--text-main)" }}>{curso.indice.titulo}</h1>
      <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>
        ~{curso.indice.horas_totales} h · {hechas.size} de {plana.length} lecciones
      </p>
      <div className="h-2.5 rounded-full overflow-hidden mb-8" style={{ backgroundColor: "var(--subtle-bg)" }}>
        <div className="h-full bg-accent-solid" style={{ width: `${pct}%` }} />
      </div>

      {estado && <ProgresoDiario estado={estado} />}

      {(
        <Link href="/repaso" className="flex items-center justify-between rounded-2xl border px-4 py-3 mb-8 font-semibold"
          style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--accent-text)", color: "var(--text-main)" }}>
          <span className="flex items-center gap-2"><RotateCcw className="w-4 h-4 text-accent" />Repaso: lo que toca hoy y refuerzo</span>
          <span className="text-accent">→</span>
        </Link>
      )}

      {sugeridos.length > 0 && (
        <div className="rounded-2xl border p-4 mb-8" style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
          <p className="font-semibold flex items-center gap-2 mb-1" style={{ color: "var(--text-main)" }}><Rocket className="w-4 h-4 text-accent" />¿Ya sabes de finanzas?</p>
          <p className="text-sm mb-3" style={{ color: "var(--text-secondary)" }}>Haz un examen corto y salta directamente al nivel que te corresponde.</p>
          <div className="flex flex-wrap gap-2">
            {sugeridos.map((d) => (
              <Link key={d.moduloId} href={`/ruta/saltar/${d.moduloId}`} className="text-sm font-semibold rounded-xl border px-3 py-2 text-accent"
                style={{ borderColor: "var(--accent-text)" }}>
                Saltar a {NIVEL[d.nivel] ?? d.nivel} (módulo {d.moduloN})
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-8">
        {curso.modulos.map((m) => (
          <section key={m.id}>
            <div className="mb-3">
              <p className="text-xs font-semibold uppercase" style={{ color: "var(--text-muted)" }}>Módulo {m.n} · {NIVEL[m.nivel] ?? m.nivel} · {m.horas} h</p>
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display font-bold text-lg" style={{ color: "var(--text-main)" }}>{m.titulo}</h2>
                {conDiploma.has(m.id) && (
                  <Link href={`/diploma/${m.id}`} className="shrink-0 flex items-center gap-1 rounded-full bg-accent-solid px-3 py-1 text-xs font-bold text-white">
                    <Award className="w-3.5 h-3.5" />Ver diploma
                  </Link>
                )}
                {saltables.has(m.id) && (
                  <Link href={`/ruta/saltar/${m.id}`} className="shrink-0 flex items-center gap-1 text-xs font-semibold text-accent">
                    <Rocket className="w-3.5 h-3.5" />Saltar aquí
                  </Link>
                )}
              </div>
            </div>
            <ul className="space-y-2">
              {m.lecciones.map((l) => {
                const e = est.get(l.id) ?? "bloqueada";
                const Icono = ICONO[l.tipo] ?? BookOpen;
                const fila = (
                  <div className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${e === "bloqueada" ? "opacity-50" : ""}`}
                    style={{ backgroundColor: "var(--card-bg)", borderColor: e === "actual" ? "var(--accent-text)" : "var(--border-light)" }}>
                    <span className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${e === "completada" ? "bg-accent-solid text-white" : e === "actual" ? "bg-accent-solid/15 text-accent" : ""}`}
                      style={e === "bloqueada" ? { backgroundColor: "var(--subtle-bg)", color: "var(--text-muted)" } : undefined}>
                      {e === "completada" ? <Check className="w-5 h-5" /> : e === "actual" ? <Play className="w-4 h-4 fill-current" /> : <Lock className="w-4 h-4" />}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate" style={{ color: "var(--text-main)" }}>{l.titulo}</p>
                      <p className="text-xs flex items-center gap-1" style={{ color: "var(--text-muted)" }}><Icono className="w-3 h-3" />{l.tipo} · {minutosReales(l)} min</p>
                    </div>
                    <span className="flex items-center gap-0.5 text-xs font-semibold text-accent"><Zap className="w-3 h-3 fill-accent" />{l.xp}</span>
                  </div>
                );
                const pos = posGlobal.get(l.id) ?? 0;
                const nodo = (pos + 1) % LECCIONES_POR_NODO === 0 ? plana.slice(pos + 1 - LECCIONES_POR_NODO, pos + 1) : null;
                return (
                  <Fragment key={l.id}>
                    <li>{e === "bloqueada" ? <div aria-disabled="true">{fila}</div> : <Link href={`/ruta/${l.id}`}>{fila}</Link>}</li>
                    {nodo && <NodoRepaso lecciones={nodo} hechas={hechas} />}
                  </Fragment>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      <div className="mt-10"><AvisoEducativo /></div>
    </div>
  );
}

/** Nodo de repaso generado en la UI (no existe en el JSON del curso): repasa las 5 lecciones anteriores. */
function NodoRepaso({ lecciones, hechas }: { lecciones: LeccionPlana[]; hechas: Set<string> }) {
  const listo = lecciones.every((x) => hechas.has(x.id));
  const contenido = (
    <div className={`flex items-center gap-3 rounded-2xl border-2 border-dashed px-4 py-3 ${listo ? "" : "opacity-50"}`}
      style={{ backgroundColor: "var(--card-bg)", borderColor: listo ? "var(--accent-text)" : "var(--border-light)" }}>
      <span className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 bg-accent-solid/15 text-accent">
        {listo ? <RotateCcw className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
      </span>
      <div className="flex-1 min-w-0">
        <p className="font-semibold" style={{ color: "var(--text-main)" }}>Repaso de las últimas {lecciones.length} lecciones</p>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>{listo ? "Afianza lo que acabas de aprender" : "Se abre al completar esas lecciones"}</p>
      </div>
    </div>
  );
  const href = `/repaso?lecciones=${lecciones.map((x) => x.id).join(",")}`;
  return <li>{listo ? <Link href={href}>{contenido}</Link> : <div aria-disabled="true">{contenido}</div>}</li>;
}
