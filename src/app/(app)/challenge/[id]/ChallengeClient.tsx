"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import { Challenge, Question } from "@/types";
import { ArrowLeft, ArrowRight, CheckCircle, XCircle, Zap, Trophy } from "lucide-react";

interface Props {
  challenge: Challenge;
  questions: Question[];
  userId: string;
  alreadyCompleted: boolean;
  previousScore: number | null;
}

type Step = "content" | "quiz" | "result";

const difficultyLabel = {
  basico: "Básico",
  intermedio: "Intermedio",
  avanzado: "Avanzado",
};

function useCountUp(target: number, duration = 1200) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (target === 0) return;
    const start = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress >= 1) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return count;
}

export default function ChallengeClient({
  challenge, questions, userId, alreadyCompleted, previousScore,
}: Props) {
  const router = useRouter();
  const [step, setStep] = useState<Step>(alreadyCompleted ? "result" : "content");
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [saving, setSaving] = useState(false);

  const question = questions[currentQ];
  const totalQuestions = questions.length;
  const score = alreadyCompleted ? (previousScore ?? 0) : answers.filter(Boolean).length;
  const xpEarned = Math.round((score / Math.max(totalQuestions, 1)) * challenge.xp_reward);
  const finalScore = alreadyCompleted ? (previousScore ?? 0) : answers.filter(Boolean).length;
  const percentage = totalQuestions > 0 ? Math.round((finalScore / totalQuestions) * 100) : 100;

  const xpDisplay = useCountUp(step === "result" && !alreadyCompleted ? xpEarned : 0);

  const options: { key: "a" | "b" | "c" | "d"; label: string }[] = question
    ? [
        { key: "a", label: question.option_a },
        { key: "b", label: question.option_b },
        { key: "c", label: question.option_c },
        { key: "d", label: question.option_d },
      ]
    : [];

  function handleSelect(key: string) {
    if (selected) return;
    setSelected(key);
    setShowExplanation(true);
  }

  function handleNext() {
    if (!selected || !question) return;
    const isCorrect = selected === question.correct_answer;
    const newAnswers = [...answers, isCorrect];
    if (currentQ + 1 < totalQuestions) {
      setAnswers(newAnswers);
      setCurrentQ(currentQ + 1);
      setSelected(null);
      setShowExplanation(false);
    } else {
      finishQuiz(newAnswers);
    }
  }

  async function finishQuiz(finalAnswers: boolean[]) {
    setSaving(true);
    const finalScore = finalAnswers.filter(Boolean).length;
    const earnedXP = Math.round((finalScore / Math.max(totalQuestions, 1)) * challenge.xp_reward);
    const supabase = createClient();
    await supabase.from("user_challenges").insert({ user_id: userId, challenge_id: challenge.id, score: finalScore });
    const { data: profile } = await supabase.from("profiles").select("xp, streak, last_activity_date").eq("id", userId).single();
    if (profile) {
      const today = new Date().toISOString().split("T")[0];
      const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
      const newStreak = profile.last_activity_date === yesterday ? profile.streak + 1
        : profile.last_activity_date === today ? profile.streak : 1;
      await supabase.from("profiles").update({ xp: profile.xp + earnedXP, streak: newStreak, last_activity_date: today }).eq("id", userId);
    }
    setAnswers(finalAnswers);
    setSaving(false);
    setStep("result");
  }

  if (step === "content") {
    return (
      <motion.div className="max-w-2xl mx-auto px-4 py-8"
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <button onClick={() => router.push("/dashboard")}
          className="flex items-center gap-2 mb-6 transition-colors"
          style={{ color: "var(--text-muted)" }}>
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>

        <div className="rounded-2xl p-6 shadow-sm border mb-6"
          style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full"
              style={{ backgroundColor: "var(--subtle-bg)", color: "var(--text-secondary)" }}>
              {difficultyLabel[challenge.difficulty]}
            </span>
            <span className="flex items-center gap-1 text-xs font-semibold text-[#FF6D00]">
              <Zap className="w-3.5 h-3.5 fill-[#FF6D00]" /> +{challenge.xp_reward} XP
            </span>
          </div>
          <h1 className="font-display font-bold text-2xl mb-3" style={{ color: "var(--text-main)" }}>
            {challenge.title}
          </h1>
          <p className="text-base leading-relaxed mb-6" style={{ color: "var(--text-secondary)" }}>
            {challenge.description}
          </p>
          <div className="rounded-xl p-5 text-sm leading-relaxed whitespace-pre-line border"
            style={{ backgroundColor: "var(--subtle-bg)", color: "var(--text-secondary)", borderColor: "var(--border-light)" }}>
            {challenge.content}
          </div>
        </div>

        {totalQuestions > 0 ? (
          <motion.button onClick={() => setStep("quiz")}
            className="w-full bg-[#00C853] hover:bg-[#00a844] text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 text-lg"
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}>
            Empezar quiz ({totalQuestions} preguntas) <ArrowRight className="w-5 h-5" />
          </motion.button>
        ) : (
          <button onClick={() => router.push("/dashboard")}
            className="w-full font-bold py-4 rounded-2xl"
            style={{ backgroundColor: "var(--subtle-bg)", color: "var(--text-muted)" }}>
            Volver al inicio
          </button>
        )}
      </motion.div>
    );
  }

  if (step === "quiz" && question) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="mb-6">
          <div className="flex items-center justify-between text-sm mb-2"
            style={{ color: "var(--text-muted)" }}>
            <span>Pregunta {currentQ + 1} de {totalQuestions}</span>
            <span className="font-semibold text-[#00C853]">{answers.filter(Boolean).length} correctas</span>
          </div>
          <div className="w-full rounded-full h-2 overflow-hidden" style={{ backgroundColor: "var(--subtle-bg)" }}>
            <motion.div className="bg-[#00C853] h-2 rounded-full" initial={false}
              animate={{ width: `${(currentQ / totalQuestions) * 100}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }} />
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={currentQ}
            initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.25, ease: "easeOut" }}>
            <div className="rounded-2xl p-6 shadow-sm border mb-4"
              style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
              <h2 className="font-display font-semibold text-xl mb-6" style={{ color: "var(--text-main)" }}>
                {question.question}
              </h2>

              <div className="flex flex-col gap-3">
                {options.map(({ key, label }) => {
                  const isSelected = selected === key;
                  const isCorrect = key === question.correct_answer;
                  let bg = "var(--card-bg)";
                  let border = "var(--border-mid)";
                  let color = "var(--text-secondary)";
                  if (selected) {
                    if (isCorrect) { bg = "#f0fdf4"; border = "#00C853"; color = "#166534"; }
                    else if (isSelected) { bg = "#fef2f2"; border = "#f87171"; color = "#991b1b"; }
                    else { bg = "var(--subtle-bg)"; border = "var(--border-light)"; color = "var(--text-faint)"; }
                  }
                  return (
                    <motion.button key={key} onClick={() => handleSelect(key)} disabled={!!selected}
                      className="w-full text-left px-4 py-3.5 rounded-xl border-2 font-medium transition-colors flex items-center gap-3"
                      style={{ backgroundColor: bg, borderColor: border, color }}
                      animate={selected
                        ? isCorrect ? { scale: [1, 1.03, 1] }
                        : isSelected && !isCorrect ? { x: [0, -8, 8, -8, 8, 0] } : {}
                        : {}}
                      transition={{ duration: 0.4, delay: 0.05 }}
                      whileHover={!selected ? { scale: 1.01 } : {}}
                      whileTap={!selected ? { scale: 0.99 } : {}}>
                      <span className="w-6 h-6 rounded-full border-2 border-current flex items-center justify-center text-xs font-bold shrink-0 uppercase">
                        {key}
                      </span>
                      {label}
                      {selected && isCorrect && <CheckCircle className="w-5 h-5 text-[#00C853] ml-auto shrink-0" />}
                      {isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-400 ml-auto shrink-0" />}
                    </motion.button>
                  );
                })}
              </div>

              <AnimatePresence>
                {showExplanation && question.explanation && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                    <div className="mt-4 p-4 bg-blue-50 rounded-xl text-blue-800 text-sm leading-relaxed border border-blue-100">
                      <span className="font-semibold">Explicación: </span>{question.explanation}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </AnimatePresence>

        <AnimatePresence>
          {selected && (
            <motion.button onClick={handleNext} disabled={saving}
              className="w-full bg-[#1A1A2E] hover:bg-[#2a2a4e] text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              {currentQ + 1 < totalQuestions ? "Siguiente pregunta" : saving ? "Guardando..." : "Ver resultado"}
              <ArrowRight className="w-5 h-5" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    );
  }

  const earnedXPDisplay = alreadyCompleted ? (previousScore ?? 0) : xpDisplay;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <motion.div className="rounded-3xl p-8 shadow-sm border text-center"
        style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}>
        <motion.div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#00C853]/20 to-[#00C853]/5 flex items-center justify-center mx-auto mb-6"
          initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.15 }}>
          <Trophy className="w-12 h-12 text-[#00C853]" />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.3 }}>
          <h1 className="font-display font-bold text-3xl mb-2" style={{ color: "var(--text-main)" }}>
            {percentage >= 80 ? "¡Excelente!" : percentage >= 50 ? "¡Bien hecho!" : "Sigue practicando"}
          </h1>
          <p className="mb-8" style={{ color: "var(--text-muted)" }}>
            {alreadyCompleted ? "Ya completaste este reto." : "Has completado el reto."}
          </p>
        </motion.div>

        {totalQuestions > 0 && (
          <motion.div className="flex justify-center gap-10 mb-8"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.3 }}>
            <div>
              <div className="font-display font-extrabold text-4xl" style={{ color: "var(--text-main)" }}>
                {finalScore}/{totalQuestions}
              </div>
              <div className="text-sm mt-1" style={{ color: "var(--text-faint)" }}>Respuestas</div>
            </div>
            <div className="w-px" style={{ backgroundColor: "var(--border-mid)" }} />
            <div>
              <div className="font-display font-extrabold text-4xl text-[#FF6D00]">
                +{earnedXPDisplay} XP
              </div>
              <div className="text-sm mt-1" style={{ color: "var(--text-faint)" }}>Ganados</div>
            </div>
          </motion.div>
        )}

        <motion.button onClick={() => router.push("/dashboard")}
          className="w-full bg-[#00C853] hover:bg-[#00a844] text-white font-bold py-4 rounded-2xl"
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.3 }}
          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
          Volver al inicio
        </motion.button>
      </motion.div>
    </div>
  );
}
