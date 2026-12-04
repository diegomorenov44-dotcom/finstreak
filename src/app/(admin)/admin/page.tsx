import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { BookOpen, Users, CheckCircle, Plus, Tag } from "lucide-react";

export default async function AdminDashboard() {
  const supabase = await createClient();

  const [
    { count: totalUsers },
    { count: totalChallenges },
    { count: totalCompletions },
    { count: totalCategories },
    { data: recentChallenges },
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("challenges").select("*", { count: "exact", head: true }),
    supabase.from("user_challenges").select("*", { count: "exact", head: true }),
    supabase.from("categories").select("*", { count: "exact", head: true }),
    supabase.from("challenges")
      .select("id, title, type, difficulty, scheduled_date, xp_reward")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const stats = [
    { label: "Usuarios registrados", value: totalUsers ?? 0, icon: Users, color: "text-blue-500", bg: "bg-blue-50" },
    { label: "Retos creados", value: totalChallenges ?? 0, icon: BookOpen, color: "text-[#00C853]", bg: "bg-green-50" },
    { label: "Retos completados", value: totalCompletions ?? 0, icon: CheckCircle, color: "text-[#FF6D00]", bg: "bg-orange-50" },
    { label: "Categorías", value: totalCategories ?? 0, icon: Tag, color: "text-purple-500", bg: "bg-purple-50" },
  ];

  const difficultyColor: Record<string, string> = {
    basico: "bg-green-100 text-green-700",
    intermedio: "bg-yellow-100 text-yellow-700",
    avanzado: "bg-red-100 text-red-700",
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-2xl text-gray-900">Panel de control</h1>
          <p className="text-gray-500 text-sm mt-1">Gestiona el contenido de FinStreak</p>
        </div>
        <Link
          href="/admin/challenges/new"
          className="flex items-center gap-2 bg-[#00C853] hover:bg-[#00a844] text-white font-semibold px-4 py-2.5 rounded-xl transition-colors text-sm"
        >
          <Plus className="w-4 h-4" />
          Nuevo reto
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div className="font-display font-bold text-2xl text-gray-900">{stat.value}</div>
            <div className="text-gray-500 text-sm mt-0.5">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Retos recientes */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-display font-semibold text-gray-900">Últimos retos añadidos</h2>
          <Link href="/admin/challenges" className="text-[#00C853] text-sm font-medium hover:underline">
            Ver todos
          </Link>
        </div>
        <div className="divide-y divide-gray-50">
          {recentChallenges?.map((challenge) => (
            <div key={challenge.id} className="flex items-center justify-between px-5 py-3.5">
              <div className="flex items-center gap-3">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${difficultyColor[challenge.difficulty]}`}>
                  {challenge.difficulty}
                </span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${challenge.type === "habit" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"}`}>
                  {challenge.type === "habit" ? "Hábito" : "Quiz"}
                </span>
                <span className="text-gray-800 text-sm font-medium">{challenge.title}</span>
              </div>
              <div className="flex items-center gap-3">
                {challenge.scheduled_date && (
                  <span className="text-gray-400 text-xs">{challenge.scheduled_date}</span>
                )}
                <Link
                  href={`/admin/challenges/${challenge.id}/edit`}
                  className="text-xs text-gray-400 hover:text-gray-700 font-medium transition-colors"
                >
                  Editar
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
