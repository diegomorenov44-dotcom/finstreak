import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import ChallengeCard from "@/components/ChallengeCard";
import StreakBadge from "@/components/StreakBadge";
import XPBar from "@/components/XPBar";
import { Trophy, Flame } from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const today = format(new Date(), "yyyy-MM-dd");

  const { data: todayChallenge } = await supabase
    .from("challenges")
    .select("*, categories(*)")
    .eq("scheduled_date", today)
    .single();

  const { data: completedToday } = await supabase
    .from("user_challenges")
    .select("challenge_id")
    .eq("user_id", user.id)
    .eq("challenge_id", todayChallenge?.id ?? "")
    .maybeSingle();

  const { data: recentChallenges } = await supabase
    .from("challenges")
    .select("*, categories(*)")
    .neq("scheduled_date", today)
    .order("scheduled_date", { ascending: false })
    .limit(5);

  const { data: completedIds } = await supabase
    .from("user_challenges")
    .select("challenge_id")
    .eq("user_id", user.id);

  const completedSet = new Set((completedIds ?? []).map((c) => c.challenge_id));

  const todayLabel = format(new Date(), "EEEE d 'de' MMMM", { locale: es });

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-gray-500 text-sm capitalize">{todayLabel}</p>
          <h1 className="font-display font-bold text-2xl text-gray-900">
            ¡Hola, {profile?.full_name?.split(" ")[0] ?? "crack"}! 👋
          </h1>
        </div>
        <StreakBadge streak={profile?.streak ?? 0} size="md" />
      </div>

      {/* XP Bar */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-6">
        <XPBar xp={profile?.xp ?? 0} />
      </div>

      {/* Reto del día */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Flame className="w-5 h-5 text-[#FF6D00] fill-[#FF6D00]" />
          <h2 className="font-display font-bold text-lg text-gray-900">Reto del día</h2>
        </div>

        {todayChallenge ? (
          <ChallengeCard
            challenge={todayChallenge}
            completed={!!completedToday}
          />
        ) : (
          <div className="bg-white rounded-2xl p-8 border border-gray-200 text-center">
            <p className="text-gray-400 text-sm">No hay reto programado para hoy.</p>
            <p className="text-gray-500 text-xs mt-1">¡Vuelve mañana!</p>
          </div>
        )}
      </section>

      {/* Retos anteriores */}
      {recentChallenges && recentChallenges.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-[#00C853]" />
            <h2 className="font-display font-bold text-lg text-gray-900">Retos anteriores</h2>
          </div>
          <div className="flex flex-col gap-3">
            {recentChallenges.map((challenge) => (
              <ChallengeCard
                key={challenge.id}
                challenge={challenge}
                completed={completedSet.has(challenge.id)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
