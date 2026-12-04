"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Category, Challenge, Question } from "@/types";
import { Plus, Trash2, Loader2, ChevronDown, ChevronUp } from "lucide-react";

interface Props {
  categories: Category[];
  challenge?: Challenge;
  questions?: Question[];
}

interface QuestionDraft {
  id?: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: "a" | "b" | "c" | "d";
  explanation: string;
}

const emptyQuestion = (): QuestionDraft => ({
  question: "", option_a: "", option_b: "", option_c: "", option_d: "",
  correct_answer: "a", explanation: "",
});

const inputClass = "w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#00C853] transition-colors bg-white";
const labelClass = "block text-sm font-medium text-gray-700 mb-1.5";

export default function ChallengeForm({ categories, challenge, questions: initialQuestions }: Props) {
  const router = useRouter();
  const isEditing = !!challenge;

  const [title, setTitle] = useState(challenge?.title ?? "");
  const [description, setDescription] = useState(challenge?.description ?? "");
  const [content, setContent] = useState(challenge?.content ?? "");
  const [difficulty, setDifficulty] = useState(challenge?.difficulty ?? "basico");
  const [categoryId, setCategoryId] = useState(challenge?.category_id ?? "");
  const [xpReward, setXpReward] = useState(challenge?.xp_reward ?? 15);
  const [scheduledDate, setScheduledDate] = useState(challenge?.scheduled_date ?? "");
  const [type, setType] = useState<"quiz" | "habit">(challenge?.type ?? "quiz");
  const [habitTarget, setHabitTarget] = useState(challenge?.habit_target ?? 1);
  const [habitUnit, setHabitUnit] = useState(challenge?.habit_unit ?? "");
  const [habitDays, setHabitDays] = useState(challenge?.habit_duration_days ?? 30);
  const [questions, setQuestions] = useState<QuestionDraft[]>(
    initialQuestions?.map((q) => ({
      id: q.id, question: q.question, option_a: q.option_a, option_b: q.option_b,
      option_c: q.option_c, option_d: q.option_d, correct_answer: q.correct_answer,
      explanation: q.explanation ?? "",
    })) ?? [emptyQuestion()]
  );
  const [expandedQ, setExpandedQ] = useState<number>(0);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateQuestion(index: number, field: keyof QuestionDraft, value: string) {
    setQuestions((prev) => prev.map((q, i) => i === index ? { ...q, [field]: value } : q));
  }

  function addQuestion() {
    setQuestions((prev) => [...prev, emptyQuestion()]);
    setExpandedQ(questions.length);
  }

  function removeQuestion(index: number) {
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSave() {
    if (!title || !description || !content) {
      setError("Título, descripción y contenido son obligatorios.");
      return;
    }
    setSaving(true);
    setError(null);
    const supabase = createClient();

    const challengeData = {
      title, description, content,
      difficulty: difficulty as Challenge["difficulty"],
      category_id: categoryId || null,
      xp_reward: xpReward,
      scheduled_date: scheduledDate || null,
      type,
      habit_target: type === "habit" ? habitTarget : null,
      habit_unit: type === "habit" ? habitUnit : null,
      habit_duration_days: type === "habit" ? habitDays : null,
    };

    let challengeId = challenge?.id;

    if (isEditing) {
      const { error: err } = await supabase.from("challenges").update(challengeData).eq("id", challengeId!);
      if (err) { setError("Error al guardar: " + err.message); setSaving(false); return; }
    } else {
      const { data, error: err } = await supabase.from("challenges").insert(challengeData).select().single();
      if (err || !data) { setError("Error al crear: " + err?.message); setSaving(false); return; }
      challengeId = data.id;
    }

    if (type === "quiz" && challengeId) {
      if (isEditing) {
        const existingIds = questions.filter((q) => q.id).map((q) => q.id!);
        if (existingIds.length > 0) {
          await supabase.from("questions").delete().eq("challenge_id", challengeId).not("id", "in", `(${existingIds.join(",")})`);
        } else {
          await supabase.from("questions").delete().eq("challenge_id", challengeId);
        }
      }

      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        const qData = {
          challenge_id: challengeId,
          question: q.question, option_a: q.option_a, option_b: q.option_b,
          option_c: q.option_c, option_d: q.option_d,
          correct_answer: q.correct_answer, explanation: q.explanation || null,
          order_num: i + 1,
        };
        if (q.id) {
          await supabase.from("questions").update(qData).eq("id", q.id);
        } else {
          await supabase.from("questions").insert(qData);
        }
      }
    }

    router.push("/admin/challenges");
    router.refresh();
  }

  async function handleDelete() {
    if (!challenge?.id || !confirm("¿Eliminar este reto? Esta acción no se puede deshacer.")) return;
    setDeleting(true);
    const supabase = createClient();
    await supabase.from("questions").delete().eq("challenge_id", challenge.id);
    await supabase.from("challenges").delete().eq("id", challenge.id);
    router.push("/admin/challenges");
    router.refresh();
  }

  return (
    <div className="max-w-3xl space-y-6">
      {/* Tipo de reto */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h2 className="font-display font-semibold text-gray-900 mb-4">Tipo de reto</h2>
        <div className="flex gap-3">
          {(["quiz", "habit"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`flex-1 py-3 rounded-xl border-2 font-semibold text-sm transition-all ${
                type === t ? "border-[#00C853] bg-green-50 text-[#00C853]" : "border-gray-200 text-gray-500 hover:border-gray-300"
              }`}
            >
              {t === "quiz" ? "📚 Quiz educativo" : "🎯 Reto de hábito"}
            </button>
          ))}
        </div>
      </div>

      {/* Datos básicos */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
        <h2 className="font-display font-semibold text-gray-900">Información básica</h2>

        <div>
          <label className={labelClass}>Título *</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej: ¿Qué es un ETF?" className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>Descripción corta *</label>
          <input type="text" value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="Una frase que explique el reto" className={inputClass} />
        </div>

        <div>
          <label className={labelClass}>Contenido educativo *</label>
          <textarea value={content} onChange={(e) => setContent(e.target.value)}
            placeholder="Explica el concepto financiero en detalle. Puedes usar saltos de línea."
            rows={8} className={`${inputClass} resize-none`} />
          <p className="text-gray-400 text-xs mt-1">Usa saltos de línea para separar párrafos. Puedes usar ** para negrita.</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Dificultad</label>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as "basico" | "intermedio" | "avanzado")} className={inputClass}>
              <option value="basico">Básico</option>
              <option value="intermedio">Intermedio</option>
              <option value="avanzado">Avanzado</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>XP al completar</label>
            <input type="number" value={xpReward} onChange={(e) => setXpReward(Number(e.target.value))}
              min={5} max={200} className={inputClass} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Categoría</label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputClass}>
              <option value="">Sin categoría</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
              ))}
            </select>
          </div>
          {type === "quiz" && (
            <div>
              <label className={labelClass}>Fecha programada</label>
              <input type="date" value={scheduledDate} onChange={(e) => setScheduledDate(e.target.value)} className={inputClass} />
            </div>
          )}
        </div>
      </div>

      {/* Opciones de hábito */}
      {type === "habit" && (
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
          <h2 className="font-display font-semibold text-gray-900">Configuración del hábito</h2>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className={labelClass}>Meta numérica</label>
              <input type="number" value={habitTarget} onChange={(e) => setHabitTarget(Number(e.target.value))}
                min={1} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Unidad</label>
              <input type="text" value={habitUnit} onChange={(e) => setHabitUnit(e.target.value)}
                placeholder="euros, días, acción..." className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Duración (días)</label>
              <input type="number" value={habitDays} onChange={(e) => setHabitDays(Number(e.target.value))}
                min={1} className={inputClass} />
            </div>
          </div>
          <p className="text-gray-400 text-xs">Para retos de una sola acción usa: Meta = 1, Unidad = &quot;acción&quot;</p>
        </div>
      )}

      {/* Preguntas (solo quiz) */}
      {type === "quiz" && (
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-gray-900">
              Preguntas del quiz ({questions.length})
            </h2>
            <button onClick={addQuestion}
              className="flex items-center gap-1.5 text-sm text-[#00C853] font-semibold hover:underline">
              <Plus className="w-4 h-4" /> Añadir pregunta
            </button>
          </div>

          <div className="space-y-3">
            {questions.map((q, i) => (
              <div key={i} className="border border-gray-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpandedQ(expandedQ === i ? -1 : i)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
                >
                  <span className="text-sm font-medium text-gray-700">
                    {q.question ? `P${i + 1}: ${q.question.slice(0, 60)}${q.question.length > 60 ? "..." : ""}` : `Pregunta ${i + 1} (sin texto)`}
                  </span>
                  <div className="flex items-center gap-2">
                    {questions.length > 1 && (
                      <span onClick={(e) => { e.stopPropagation(); removeQuestion(i); }}
                        className="text-gray-400 hover:text-red-500 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </span>
                    )}
                    {expandedQ === i ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                  </div>
                </button>

                {expandedQ === i && (
                  <div className="p-4 space-y-3">
                    <div>
                      <label className={labelClass}>Pregunta *</label>
                      <input type="text" value={q.question} onChange={(e) => updateQuestion(i, "question", e.target.value)}
                        placeholder="¿Cuál es la diferencia entre...?" className={inputClass} />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {(["a", "b", "c", "d"] as const).map((opt) => (
                        <div key={opt}>
                          <label className={labelClass}>Opción {opt.toUpperCase()}</label>
                          <input type="text" value={q[`option_${opt}`]}
                            onChange={(e) => updateQuestion(i, `option_${opt}`, e.target.value)}
                            placeholder={`Respuesta ${opt.toUpperCase()}`} className={inputClass} />
                        </div>
                      ))}
                    </div>
                    <div>
                      <label className={labelClass}>Respuesta correcta</label>
                      <select value={q.correct_answer} onChange={(e) => updateQuestion(i, "correct_answer", e.target.value)} className={inputClass}>
                        <option value="a">A</option>
                        <option value="b">B</option>
                        <option value="c">C</option>
                        <option value="d">D</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>Explicación (opcional)</label>
                      <textarea value={q.explanation} onChange={(e) => updateQuestion(i, "explanation", e.target.value)}
                        placeholder="Explica por qué esa es la respuesta correcta..."
                        rows={2} className={`${inputClass} resize-none`} />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Errores y acciones */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-red-600 text-sm">{error}</div>
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 bg-[#00C853] hover:bg-[#00a844] disabled:opacity-60 text-white font-bold px-6 py-3 rounded-xl transition-colors"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          {saving ? "Guardando..." : isEditing ? "Guardar cambios" : "Crear reto"}
        </button>

        <button onClick={() => router.push("/admin/challenges")}
          className="text-gray-500 hover:text-gray-700 font-medium px-4 py-3 transition-colors text-sm">
          Cancelar
        </button>

        {isEditing && (
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="ml-auto flex items-center gap-2 text-red-500 hover:text-red-700 font-medium px-4 py-3 transition-colors text-sm"
          >
            <Trash2 className="w-4 h-4" />
            {deleting ? "Eliminando..." : "Eliminar reto"}
          </button>
        )}
      </div>
    </div>
  );
}
