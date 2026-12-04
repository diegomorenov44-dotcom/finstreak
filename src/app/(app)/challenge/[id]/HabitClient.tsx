"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Challenge, HabitLog } from "@/types";
import { ArrowLeft, CheckCircle, Plus, Minus, Target, Zap, TrendingUp } from "lucide-react";

interface Props {
  challenge: Challenge;
  userId: string;
  logs: HabitLog[];
  alreadyCompleted: boolean;
}

export default function HabitClient({ challenge, userId, logs, alreadyCompleted }: Props) {
  const router = useRouter();
  const [value, setValue] = useState(1);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [localLogs, setLocalLogs] = useState(logs);

  const totalProgress = localLogs.reduce((sum, l) => sum + Number(l.value), 0);
  const target = challenge.habit_target ?? 1;
  const isOneTime = challenge.habit_unit === "acción";
  const progressPercent = Math.min((totalProgress / target) * 100, 100);
  const isComplete = alreadyCompleted || (isOneTime ? localLogs.length > 0 : totalProgress >= target);

  const todayLogs = localLogs.filter(
    (l) => new Date(l.logged_at).toDateString() === new Date().toDateString()
  );
  const alreadyLoggedToday = todayLogs.length > 0;

  async function handleLog() {
    setSaving(true);
    const supabase = createClient();
    const { data: newLog } = await supabase
      .from("habit_logs")
      .insert({ user_id: userId, challenge_id: challenge.id, value, notes: notes || null })
      .select().single();
    if (newLog) setLocalLogs([...localLogs, newLog]);

    const newTotal = totalProgress + value;
    const nowComplete = isOneTime ? true : newTotal >= target;

    if (nowComplete && !alreadyCompleted) {
      await supabase.from("user_challenges").upsert({ user_id: userId, challenge_id: challenge.id, score: target });
      const { data: profile } = await supabase.from("profiles").select("xp, streak, last_activity_date").eq("id", userId).single();
      if (profile) {
        const today = new Date().toISOString().split("T")[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
        const newStreak = profile.last_activity_date === yesterday ? profile.streak + 1
          : profile.last_activity_date === today ? profile.streak : 1;
        await supabase.from("profiles").update({ xp: profile.xp + challenge.xp_reward, streak: newStreak, last_activity_date: today }).eq("id", userId);
      }
    }
    setSaving(false);
    setSaved(true);
    setNotes("");
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button onClick={() => router.push("/dashboard")}
        className="flex items-center gap-2 mb-6 transition-colors"
        style={{ color: "var(--text-muted)" }}>
        <ArrowLeft className="w-4 h-4" /> Volver
      </button>

      {/* Header */}
      <div className="rounded-2xl p-6 shadow-sm border mb-6"
        style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700">
            Reto de hábito
          </span>
          <span className="flex items-center gap-1 text-xs font-semibold text-[#FF6D00]">
            <Zap className="w-3.5 h-3.5 fill-[#FF6D00]" /> +{challenge.xp_reward} XP al completar
          </span>
        </div>
        <h1 className="font-display font-bold text-2xl mb-2" style={{ color: "var(--text-main)" }}>
          {challenge.title}
        </h1>
        <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          {challenge.description}
        </p>
      </div>

      {/* Progreso */}
      {!isOneTime && (
        <div className="rounded-2xl p-5 shadow-sm border mb-6"
          style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-[#00C853]" />
              <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>Tu progreso</span>
            </div>
            <span className="font-display font-bold text-lg" style={{ color: "var(--text-main)" }}>
              {totalProgress} / {target} {challenge.habit_unit}
            </span>
          </div>
          <div className="w-full rounded-full h-4 overflow-hidden" style={{ backgroundColor: "var(--subtle-bg)" }}>
            <div className="h-full bg-[#00C853] rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }} />
          </div>
          <p className="text-xs mt-2" style={{ color: "var(--text-faint)" }}>
            {Math.round(progressPercent)}% completado
          </p>
        </div>
      )}

      {/* Completado */}
      {isComplete && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-5 mb-6 flex items-center gap-4">
          <CheckCircle className="w-10 h-10 text-[#00C853] shrink-0" />
          <div>
            <p className="font-display font-bold text-green-800">¡Reto completado!</p>
            <p className="text-green-600 text-sm">Has ganado {challenge.xp_reward} XP. ¡Sigue así!</p>
          </div>
        </div>
      )}

      {/* Contenido educativo */}
      <div className="rounded-2xl p-6 shadow-sm border mb-6"
        style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-[#00C853]" />
          <h2 className="font-display font-semibold" style={{ color: "var(--text-main)" }}>
            Cómo completar este reto
          </h2>
        </div>
        <div className="text-sm leading-relaxed whitespace-pre-line rounded-xl p-4"
          style={{ color: "var(--text-secondary)", backgroundColor: "var(--subtle-bg)" }}>
          {challenge.content}
        </div>
      </div>

      {/* Registrar progreso */}
      {!isOneTime && !isComplete && (
        <div className="rounded-2xl p-6 shadow-sm border mb-6"
          style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
          <h2 className="font-display font-semibold mb-4" style={{ color: "var(--text-main)" }}>
            {alreadyLoggedToday ? "Ya registraste hoy ✓" : "Registrar progreso de hoy"}
          </h2>
          <div className="flex items-center gap-4 mb-4">
            <button onClick={() => setValue(Math.max(1, value - 1))}
              className="w-10 h-10 rounded-full flex items-center justify-center transition-colors"
              style={{ backgroundColor: "var(--subtle-bg)", color: "var(--text-main)" }}>
              <Minus className="w-4 h-4" />
            </button>
            <div className="flex-1 text-center">
              <span className="font-display font-bold text-4xl" style={{ color: "var(--text-main)" }}>{value}</span>
              <span className="text-sm ml-2" style={{ color: "var(--text-faint)" }}>{challenge.habit_unit}</span>
            </div>
            <button onClick={() => setValue(value + 1)}
              className="w-10 h-10 rounded-full flex items-center justify-center transition-colors"
              style={{ backgroundColor: "var(--subtle-bg)", color: "var(--text-main)" }}>
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)}
            placeholder="Nota opcional (ej: ahorré con el café)"
            className="w-full rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#00C853] mb-4 border"
            style={{ backgroundColor: "var(--subtle-bg)", color: "var(--text-main)", borderColor: "var(--border-mid)" }} />
          <button onClick={handleLog} disabled={saving}
            className="w-full bg-[#00C853] hover:bg-[#00a844] disabled:opacity-60 text-white font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2">
            {saved ? <><CheckCircle className="w-5 h-5" /> ¡Guardado!</> : saving ? "Guardando..." : "Registrar progreso"}
          </button>
        </div>
      )}

      {/* Acción única */}
      {isOneTime && !isComplete && (
        <button onClick={handleLog} disabled={saving}
          className="w-full bg-[#00C853] hover:bg-[#00a844] disabled:opacity-60 text-white font-bold py-4 rounded-2xl transition-colors flex items-center justify-center gap-2 text-lg">
          {saving ? "Guardando..." : <><CheckCircle className="w-6 h-6" /> ¡Lo he completado!</>}
        </button>
      )}

      {/* Historial */}
      {localLogs.length > 0 && !isOneTime && (
        <div className="mt-6">
          <h3 className="font-display font-semibold mb-3" style={{ color: "var(--text-secondary)" }}>Historial</h3>
          <div className="flex flex-col gap-2">
            {[...localLogs].reverse().slice(0, 7).map((log) => (
              <div key={log.id} className="rounded-xl px-4 py-3 border flex items-center justify-between"
                style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
                <div>
                  <span className="font-semibold text-sm" style={{ color: "var(--text-main)" }}>
                    +{log.value} {challenge.habit_unit}
                  </span>
                  {log.notes && <span className="text-xs ml-2" style={{ color: "var(--text-faint)" }}>· {log.notes}</span>}
                </div>
                <span className="text-xs" style={{ color: "var(--text-faint)" }}>
                  {new Date(log.logged_at).toLocaleDateString("es-ES", { day: "numeric", month: "short" })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
