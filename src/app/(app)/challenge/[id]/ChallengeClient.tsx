"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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

export default function ChallengeClient({
  challenge,
  questions,
  userId,
  alreadyCompleted,
  previousScore,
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

    await supabase.from("user_challenges").insert({
      user_id: userId,
      challenge_id: challenge.id,
      score: finalScore,
    });

    const { data: profile } = await supabase
      .from("profiles")
      .select("xp, streak, last_activity_date")
      .eq("id", userId)
      .single();

    if (profile) {
      const today = new Date().toISOString().split("T")[0];
      const lastActivity = profile.last_activity_date;
      const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
      const newStreak =
        lastActivity === yesterday ? profile.streak + 1
        : lastActivity === today ? profile.streak
        : 1;

      await supabase
        .from("profiles")
        .update({
          xp: profile.xp + earnedXP,
          streak: newStreak,
          last_activity_date: today,
        })
        .eq("id", userId);
    }

    setAnswers(finalAnswers);
    setSaving(false);
    setStep("result");
  }

  if (step === "content") {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <button
          onClick={() => router.push("/dashboard")}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </button>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600">
              {difficultyLabel[challenge.difficulty]}
            </span>
            <span className="flex items-center gap-1 text-xs font-semibold text-[#FF6D00]">
              <Zap className="w-3.5 h-3.5 fill-[#FF6D00]" />
              +{challenge.xp_reward} XP
            </span>
          </div>

          <h1 className="font-display font-bold text-2xl text-gray-900 mb-3">
            {challenge.title}
          </h1>
          <p className="text-gray-600 text-base leading-relaxed mb-6">
            {challenge.description}
          </p>

          <div className="bg-gray-50 rounded-xl p-5 text-gray-700 text-sm leading-relaxed whitespace-pre-line">
            {challenge.content}
          </div>
        </div>

        {totalQuestions > 0 ? (
          <button
            onClick={() => setStep("quiz")}
            className="w-full bg-[#00C853] hover:bg-[#00a844] text-white font-bold py-4 rounded-2xl transition-colors flex items-center justify-center gap-2 text-lg"
          >
            Empezar quiz ({totalQuestions} preguntas)
            <ArrowRight className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={() => router.push("/dashboard")}
            className="w-full bg-gray-200 text-gray-600 font-bold py-4 rounded-2xl"
          >
            Volver al inicio
          </button>
        )}
      </div>
    );
  }

  if (step === "quiz" && question) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
            <span>Pregunta {currentQ + 1} de {totalQuestions}</span>
            <span className="font-semibold text-[#00C853]">
              {answers.filter(Boolean).length} correctas
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-[#00C853] h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentQ) / totalQuestions) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-4">
          <h2 className="font-display font-semibold text-xl text-gray-900 mb-6">
            {question.question}
          </h2>

          <div className="flex flex-col gap-3">
            {options.map(({ key, label }) => {
              const isSelected = selected === key;
              const isCorrect = key === question.correct_answer;
              let style = "border-gray-200 bg-white text-gray-700 hover:border-[#00C853]/50";

              if (selected) {
                if (isCorrect) style = "border-[#00C853] bg-green-50 text-green-800";
                else if (isSelected && !isCorrect) style = "border-red-400 bg-red-50 text-red-800";
                else style = "border-gray-100 bg-gray-50 text-gray-400";
              }

              return (
                <button
                  key={key}
                  onClick={() => handleSelect(key)}
                  disabled={!!selected}
                  className={`w-full text-left px-4 py-3.5 rounded-xl border-2 font-medium transition-all flex items-center gap-3 ${style}`}
                >
                  <span className="w-6 h-6 rounded-full border-2 border-current flex items-center justify-center text-xs font-bold shrink-0 uppercase">
                    {key}
                  </span>
                  {label}
                  {selected && isCorrect && <CheckCircle className="w-5 h-5 text-[#00C853] ml-auto shrink-0" />}
                  {isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-400 ml-auto shrink-0" />}
                </button>
              );
            })}
          </div>

          {showExplanation && question.explanation && (
            <div className="mt-4 p-4 bg-blue-50 rounded-xl text-blue-800 text-sm leading-relaxed">
              <span className="font-semibold">Explicación: </span>
              {question.explanation}
            </div>
          )}
        </div>

        {selected && (
          <button
            onClick={handleNext}
            disabled={saving}
            className="w-full bg-[#1A1A2E] hover:bg-[#2a2a4e] text-white font-bold py-4 rounded-2xl transition-colors flex items-center justify-center gap-2"
          >
            {currentQ + 1 < totalQuestions ? "Siguiente pregunta" : saving ? "Guardando..." : "Ver resultado"}
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
      </div>
    );
  }

  // Result screen
  const finalScore = alreadyCompleted ? (previousScore ?? 0) : answers.filter(Boolean).length;
  const percentage = totalQuestions > 0 ? Math.round((finalScore / totalQuestions) * 100) : 100;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 text-center">
        <div className="w-20 h-20 rounded-full bg-[#00C853]/10 flex items-center justify-center mx-auto mb-6">
          <Trophy className="w-10 h-10 text-[#00C853]" />
        </div>

        <h1 className="font-display font-bold text-3xl text-gray-900 mb-2">
          {percentage >= 80 ? "¡Excelente!" : percentage >= 50 ? "¡Bien hecho!" : "Sigue practicando"}
        </h1>
        <p className="text-gray-500 mb-8">
          {alreadyCompleted ? "Ya completaste este reto." : "Has completado el reto."}
        </p>

        {totalQuestions > 0 && (
          <div className="flex justify-center gap-8 mb-8">
            <div>
              <div className="font-display font-extrabold text-4xl text-gray-900">
                {finalScore}/{totalQuestions}
              </div>
              <div className="text-gray-400 text-sm mt-1">Respuestas</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-4xl text-[#FF6D00]">
                +{alreadyCompleted ? previousScore ?? 0 : xpEarned} XP
              </div>
              <div className="text-gray-400 text-sm mt-1">Ganados</div>
            </div>
          </div>
        )}

        <button
          onClick={() => router.push("/dashboard")}
          className="w-full bg-[#00C853] hover:bg-[#00a844] text-white font-bold py-4 rounded-2xl transition-colors"
        >
          Volver al inicio
        </button>
      </div>
    </div>
  );
}
