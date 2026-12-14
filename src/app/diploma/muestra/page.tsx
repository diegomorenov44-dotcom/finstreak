import type { Metadata } from "next";
import { cargarCurso } from "@/lib/curso/loader";
import { datosDiploma, fechaLarga, FIRMA_IMG, FIRMANTE } from "@/lib/curso/diploma";
import { origenPeticion } from "@/lib/curso/origen";
import Diploma from "@/components/diploma/Diploma";
import Barra from "@/components/diploma/Barra";
import Marco from "@/components/diploma/Marco";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Diploma de muestra · FinStreak", robots: { index: false } };

/** Diploma de ejemplo con datos ficticios y marca «MUESTRA» (para enseñar el diseño). ?m=m06&nombre=… */
export default async function MuestraPage({ searchParams }: { searchParams: Promise<{ m?: string; nombre?: string }> }) {
  const sp = await searchParams;
  const curso = await cargarCurso();
  const m = curso?.modulos.find((x) => x.id === sp.m) ?? curso?.modulos[0];
  if (!curso || !m) return <Marco><p className="text-cream">El curso no tiene contenido.</p></Marco>;
  const nombre = (sp.nombre ?? "Lucía Fernández Gil").slice(0, 60);
  const fecha = new Date().toISOString().slice(0, 10);
  const d = datosDiploma(curso, m, nombre, fecha, await origenPeticion());
  return (
    <Marco>
      <Barra urlVerificacion={null} />
      <Diploma d={{ ...d, codigo: d.codigo ? "AF-M00-MUES-TRA0" : null }} fechaTexto={fechaLarga(fecha)} firmante={FIRMANTE} firmaImg={FIRMA_IMG} muestra />
    </Marco>
  );
}
