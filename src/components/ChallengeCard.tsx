import Link from "next/link";
import { Challenge } from "@/types";
import { Zap, CheckCircle, ChevronRight } from "lucide-react";

interface ChallengeCardProps {
  challenge: Challenge;
  completed?: boolean;
}

const difficultyConfig = {
  basico: { label: "Básico", color: "bg-green-100 text-green-700" },
  intermedio: { label: "Intermedio", color: "bg-yellow-100 text-yellow-700" },
  avanzado: { label: "Avanzado", color: "bg-red-100 text-red-700" },
};

export default function ChallengeCard({ challenge, completed = false }: ChallengeCardProps) {
  const diff = difficultyConfig[challenge.difficulty];

  return (
    <Link
      href={`/challenge/${challenge.id}`}
      className={`block rounded-2xl p-5 border transition-all hover:shadow-md ${
        completed
          ? "bg-green-50 border-green-200"
          : "bg-white border-gray-200 hover:border-[#00C853]/50"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${diff.color}`}>
              {diff.label}
            </span>
            {completed && (
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-green-100 text-green-700 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" /> Completado
              </span>
            )}
          </div>
          <h3 className="font-display font-semibold text-gray-900 text-base leading-snug mb-1">
            {challenge.title}
          </h3>
          <p className="text-gray-500 text-sm line-clamp-2">{challenge.description}</p>
        </div>
        <div className="flex flex-col items-end gap-2 shrink-0">
          <div className="flex items-center gap-1 text-[#FF6D00] font-bold text-sm">
            <Zap className="w-4 h-4 fill-[#FF6D00]" />
            +{challenge.xp_reward} XP
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </div>
      </div>
    </Link>
  );
}
