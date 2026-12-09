"use client";
import { useId } from "react";

export const eur = (n: number) =>
  isFinite(n) ? n.toLocaleString("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 2 }) : "—";

export function Campo({
  label, value, onChange, suffix, step = 1, min = 0,
}: { label: string; value: number; onChange: (n: number) => void; suffix?: string; step?: number; min?: number }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium mb-1" style={{ color: "var(--text-muted)" }}>{label}</label>
      <div className="flex items-center gap-2">
        <input
          id={id} type="number" inputMode="decimal" min={min} step={step}
          value={Number.isFinite(value) ? value : ""}
          onChange={(e) => onChange(e.target.value === "" ? NaN : Number(e.target.value))}
          className="w-full rounded-xl px-3 py-2 border bg-transparent focus:outline-none focus:border-[#00C853]"
          style={{ borderColor: "var(--border-light)", color: "var(--text-main)" }}
        />
        {suffix && <span className="text-sm" style={{ color: "var(--text-muted)" }}>{suffix}</span>}
      </div>
    </div>
  );
}

export function Marco({ titulo, children, aviso }: { titulo: string; children: React.ReactNode; aviso?: string }) {
  return (
    <section className="rounded-2xl border p-5 my-4" style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
      <h3 className="font-display font-bold mb-3" style={{ color: "var(--text-main)" }}>{titulo}</h3>
      <div className="space-y-3">{children}</div>
      {aviso && <p className="text-xs mt-4" style={{ color: "var(--text-muted)" }}>{aviso}</p>}
    </section>
  );
}

export function Resultado({ label, value, grande }: { label: string; value: string; grande?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 rounded-xl px-3 py-2" style={{ backgroundColor: "var(--subtle-bg)" }}>
      <span className="text-sm" style={{ color: "var(--text-secondary)" }}>{label}</span>
      <span className={`font-bold ${grande ? "text-xl text-[#00C853]" : ""}`} style={grande ? undefined : { color: "var(--text-main)" }}>{value}</span>
    </div>
  );
}
