import Link from "next/link";
import { Challenge } from "@/types";
import { Zap, CheckCircle, ChevronRight, Target } from "lucide-react";

interface ChallengeCardProps {
  challenge: Challenge;
  completed?: boolean;
  habitProgress?: number;
}

const difficultyConfig = {
  basico: { label: "Básico", color: "bg-green-100 text-green-700" },
  intermedio: { label: "Intermedio", color: "bg-yellow-100 text-yellow-700" },
  avanzado: { label: "Avanzado", color: "bg-red-100 text-red-700" },
};

export default function ChallengeCard({ challenge, completed = false, habitProgress = 0 }: ChallengeCardProps) {
  const diff = difficultyConfig[challenge.difficulty];
  const isHabit = challenge.type === "habit";
  const target = challenge.habit_target ?? 1;
  const progressPercent = isHabit ? Math.min((habitProgress / target) * 100, 100) : 0;

  return (
    <Link
      href={`/challenge/${challenge.id}`}
      className="group block rounded-2xl p-5 border transition-all duration-200 hover:scale-[1.015] hover:shadow-lg active:scale-[0.99]"
      style={{
        backgroundColor: completed ? undefined : "var(--card-bg)",
        borderColor: completed ? "#bbf7d0" : "var(--border-light)",
        background: completed ? "linear-gradient(135deg, #f0fdf4, #ecfdf5)" : undefined,
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${diff.color}`}>
              {diff.label}
            </span>
            {isHabit && (
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700 flex items-center gap-1">
                <Target className="w-3 h-3" /> Hábito
              </span>
            )}
            {completed && (
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-green-100 text-green-700 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Completado
              </span>
            )}
          </div>
          <h3 className="font-display font-semibold text-base leading-snug mb-1"
            style={{ color: "var(--text-main)" }}>
            {challenge.title}
          </h3>
          <p className="text-sm line-clamp-2" style={{ color: "var(--text-muted)" }}>
            {challenge.description}
          </p>
          {isHabit && !completed && (
            <div className="mt-3">
              <div className="w-full rounded-full h-2" style={{ backgroundColor: "var(--subtle-bg)" }}>
                <div
                  className="bg-gradient-to-r from-purple-500 to-purple-400 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              {habitProgress > 0 && (
                <p className="text-xs mt-1" style={{ color: "var(--text-faint)" }}>
                  {habitProgress} / {target} {challenge.habit_unit}
                </p>
              )}
            </div>
          )}
        </div>
        <div className="flex flex-col items-end gap-2 shrink-0">
          <div className="flex items-center gap-1 text-[#FF6D00] font-bold text-sm">
            <Zap className="w-4 h-4 fill-[#FF6D00]" />
            +{challenge.xp_reward} XP
          </div>
          <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-[#00C853] transition-colors" />
        </div>
      </div>
    </Link>
  );
}
