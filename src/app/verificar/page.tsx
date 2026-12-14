import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, ShieldX } from "lucide-react";
import { cargarCurso } from "@/lib/curso/loader";
import { codigoLegible, comprobar, fechaLarga, FIRMANTE } from "@/lib/curso/diploma";
import Marco from "@/components/diploma/Marco";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Verificar diploma · Arquitectura Financiera", robots: { index: false } };

/** Página pública: comprueba la firma del enlace del diploma. No consulta datos de nadie. */
export default async function VerificarPage({ searchParams }: { searchParams: Promise<{ d?: string; s?: string }> }) {
  const { d = "", s = "" } = await searchParams;
  const carga = comprobar(d, s);
  const curso = carga ? await cargarCurso() : null;
  const m = carga ? curso?.modulos.find((x) => x.id === carga.m) : undefined;

  return (
    <Marco>
      <div className="mx-auto max-w-lg rounded-3xl bg-cream p-8 text-center text-navy shadow-2xl">
        {carga && m ? (
          <>
            <BadgeCheck className="mx-auto mb-3 h-14 w-14 text-[#7a5f12]" />
            <p className="font-mono text-xs tracking-[0.3em] text-[#7a5f12]">DIPLOMA VÁLIDO</p>
            <h1 className="font-display mt-2 text-3xl font-bold italic">{carga.n}</h1>
            <p className="mt-4 leading-relaxed">
              completó y superó el <strong>Módulo {m.n}: «{m.titulo}»</strong> del curso <em>{curso?.indice.titulo}</em> de Arquitectura Financiera
              el {fechaLarga(carga.f)}.
            </p>
            <p className="mt-4 font-mono text-xs text-gray-500">Código {codigoLegible(m.n, s)} · firmado por {FIRMANTE.nombre}, {FIRMANTE.cargo}</p>
          </>
        ) : (
          <>
            <ShieldX className="mx-auto mb-3 h-14 w-14 text-red-700" />
            <h1 className="font-display text-2xl font-bold">No se ha podido verificar</h1>
            <p className="mt-3 text-gray-600">El enlace no corresponde a ningún diploma emitido por Arquitectura Financiera o está incompleto. Pide a su titular el enlace completo de verificación.</p>
          </>
        )}
        <p className="mt-6 text-xs text-gray-500">Formación no reglada de carácter educativo. No es un título oficial.</p>
        <Link href="/" className="mt-4 inline-block text-sm font-semibold text-[#7a5f12]">Conoce FinStreak →</Link>
      </div>
    </Marco>
  );
}
