import Calculadora from "@/components/calculadoras";
import { CALCULADORAS } from "@/components/calculadoras/lista";
import AvisoEducativo from "@/components/AvisoEducativo";

export default function CalculadorasPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="font-display font-bold text-2xl mb-4" style={{ color: "var(--text-main)" }}>Calculadoras</h1>
      <AvisoEducativo />
      {CALCULADORAS.map((c) => <Calculadora key={c.id} id={c.id} />)}
    </div>
  );
}
