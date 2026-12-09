"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Category } from "@/types";
import { Plus, Trash2, Loader2 } from "lucide-react";

const inputClass = "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-accent transition-colors";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");
  const [color, setColor] = useState("#c9a84c");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    const supabase = createClient();
    const { data } = await supabase.from("categories").select("*").order("name");
    setCategories(data ?? []);
    setLoading(false);
  }

  // eslint-disable-next-line react-hooks/set-state-in-effect -- carga inicial
  useEffect(() => { load(); }, []);

  async function handleAdd() {
    if (!name) return;
    setSaving(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("categories")
      .insert({ name, icon: icon || null, color, description: null })
      .select()
      .single();
    if (data) setCategories((prev) => [...prev, data]);
    setName(""); setIcon(""); setColor("#c9a84c");
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar esta categoría?")) return;
    const supabase = createClient();
    await supabase.from("categories").delete().eq("id", id);
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <div className="max-w-2xl">
      <h1 className="font-display font-bold text-2xl text-gray-900 mb-8">Categorías</h1>

      {/* Formulario nueva categoría */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm mb-6">
        <h2 className="font-display font-semibold text-gray-900 mb-4">Nueva categoría</h2>
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Nombre *</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Criptomonedas" className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Emoji / Icono</label>
            <input type="text" value={icon} onChange={(e) => setIcon(e.target.value)}
              placeholder="₿" className={inputClass} />
          </div>
        </div>
        <div className="flex items-center gap-3 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Color</label>
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)}
              className="w-12 h-10 rounded-xl border border-gray-200 cursor-pointer p-1" />
          </div>
          <div className="flex items-center gap-2 mt-5">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-sm font-bold"
              style={{ backgroundColor: color }}>
              {icon || "?"}
            </div>
            <span className="text-sm text-gray-600 font-medium">{name || "Vista previa"}</span>
          </div>
        </div>
        <button
          onClick={handleAdd}
          disabled={saving || !name}
          className="flex items-center gap-2 bg-accent-solid hover:bg-accent-hover disabled:opacity-50 text-white font-semibold px-5 py-2.5 rounded-xl transition-colors text-sm"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          {saving ? "Guardando..." : "Añadir categoría"}
        </button>
      </div>

      {/* Lista de categorías */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-display font-semibold text-gray-900">
            Categorías existentes ({categories.length})
          </h2>
        </div>
        {loading ? (
          <div className="p-8 text-center text-gray-400 text-sm">Cargando...</div>
        ) : (
          <div className="divide-y divide-gray-50">
            {categories.map((cat) => (
              <div key={cat.id} className="flex items-center justify-between px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-sm"
                    style={{ backgroundColor: cat.color ?? "#ccc" }}>
                    {cat.icon ?? "?"}
                  </div>
                  <span className="text-gray-800 text-sm font-medium">{cat.name}</span>
                </div>
                <button onClick={() => handleDelete(cat.id)}
                  className="text-gray-300 hover:text-red-500 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
