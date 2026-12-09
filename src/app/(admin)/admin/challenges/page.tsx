import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Plus, Pencil, Zap } from "lucide-react";

export default async function AdminChallengesPage() {
  const supabase = await createClient();

  const { data: challenges } = await supabase
    .from("challenges")
    .select("*, categories(name)")
    .order("created_at", { ascending: false });

  const difficultyColor: Record<string, string> = {
    basico: "bg-green-100 text-green-700",
    intermedio: "bg-yellow-100 text-yellow-700",
    avanzado: "bg-red-100 text-red-700",
  };

  const quizChallenges = challenges?.filter((c) => c.type !== "habit") ?? [];
  const habitChallenges = challenges?.filter((c) => c.type === "habit") ?? [];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-2xl text-gray-900">Retos</h1>
          <p className="text-gray-500 text-sm mt-1">{challenges?.length ?? 0} retos en total</p>
        </div>
        <Link
          href="/admin/challenges/new"
          className="flex items-center gap-2 bg-accent-solid hover:bg-accent-hover text-white font-semibold px-4 py-2.5 rounded-xl transition-colors text-sm"
        >
          <Plus className="w-4 h-4" />
          Nuevo reto
        </Link>
      </div>

      {/* Quiz challenges */}
      <section className="mb-8">
        <h2 className="font-display font-semibold text-gray-700 text-sm uppercase tracking-wide mb-3">
          Retos educativos (quiz) — {quizChallenges.length}
        </h2>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="divide-y divide-gray-50">
            {quizChallenges.map((challenge) => (
              <div key={challenge.id} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ${difficultyColor[challenge.difficulty]}`}>
                    {challenge.difficulty}
                  </span>
                  <div className="min-w-0">
                    <p className="text-gray-900 text-sm font-medium truncate">{challenge.title}</p>
                    <p className="text-gray-400 text-xs mt-0.5">
                      {(challenge.categories as { name: string } | null)?.name ?? "Sin categoría"}
                      {challenge.scheduled_date && ` · ${challenge.scheduled_date}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0 ml-4">
                  <span className="text-accent text-xs font-bold flex items-center gap-1">
                    <Zap className="w-3 h-3" />{challenge.xp_reward} XP
                  </span>
                  <Link
                    href={`/admin/challenges/${challenge.id}/edit`}
                    className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-900 font-medium transition-colors bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg"
                  >
                    <Pencil className="w-3 h-3" /> Editar
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Habit challenges */}
      <section>
        <h2 className="font-display font-semibold text-gray-700 text-sm uppercase tracking-wide mb-3">
          Retos de hábitos — {habitChallenges.length}
        </h2>
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="divide-y divide-gray-50">
            {habitChallenges.map((challenge) => (
              <div key={challenge.id} className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 bg-purple-100 text-purple-700">
                    Hábito
                  </span>
                  <div className="min-w-0">
                    <p className="text-gray-900 text-sm font-medium truncate">{challenge.title}</p>
                    <p className="text-gray-400 text-xs mt-0.5">
                      Meta: {challenge.habit_target} {challenge.habit_unit}
                      {challenge.habit_duration_days && ` · ${challenge.habit_duration_days} días`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0 ml-4">
                  <span className="text-accent text-xs font-bold flex items-center gap-1">
                    <Zap className="w-3 h-3" />{challenge.xp_reward} XP
                  </span>
                  <Link
                    href={`/admin/challenges/${challenge.id}/edit`}
                    className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-900 font-medium transition-colors bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg"
                  >
                    <Pencil className="w-3 h-3" /> Editar
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
