import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import ChallengeCard from "@/components/ChallengeCard";
import StreakBadge from "@/components/StreakBadge";
import ProgresoDiario from "@/components/ProgresoDiario";
import { leerEstado } from "@/lib/curso/aprendizaje";
import XPBar from "@/components/XPBar";
import Link from "next/link";
import InstalarApp from "@/components/InstalarApp";
import { Trophy, Flame, Target } from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const today = format(new Date(), "yyyy-MM-dd");

  const [
    { data: profile },
    { data: completedIds },
    { data: habitLogs },
    { data: todayChallenge },
    { data: recentChallenges },
    { data: habitChallenges },
    estado,
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("user_challenges").select("challenge_id").eq("user_id", user.id),
    supabase.from("habit_logs").select("challenge_id, value").eq("user_id", user.id),
    supabase.from("challenges").select("*, categories(*)")
      .eq("scheduled_date", today).eq("type", "quiz").maybeSingle(),
    supabase.from("challenges").select("*, categories(*)")
      .eq("type", "quiz").not("scheduled_date", "is", null)
      .neq("scheduled_date", today)
      .order("scheduled_date", { ascending: false }).limit(5),
    supabase.from("challenges").select("*, categories(*)")
      .eq("type", "habit").order("created_at", { ascending: true }),
    leerEstado(supabase),
  ]);

  // Aviso solo para admins: hay fotos o denuncias del muro por revisar.
  let porModerar = 0;
  if (profile?.is_admin) {
    const [{ count: fotos }, { count: denuncias }] = await Promise.all([
      supabase.from("logros").select("id", { count: "exact", head: true }).eq("foto_estado", "pendiente"),
      supabase.from("denuncias").select("id", { count: "exact", head: true }).eq("resuelta", false),
    ]);
    porModerar = (fotos ?? 0) + (denuncias ?? 0);
  }

  const completedSet = new Set((completedIds ?? []).map((c) => c.challenge_id));

  const habitProgressMap: Record<string, number> = {};
  for (const log of habitLogs ?? []) {
    habitProgressMap[log.challenge_id] = (habitProgressMap[log.challenge_id] ?? 0) + Number(log.value);
  }

  const todayLabel = format(new Date(), "EEEE d 'de' MMMM", { locale: es });

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {porModerar > 0 && (
        <Link href="/admin/logros" className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          <span>🛡️ {porModerar} {porModerar === 1 ? "cosa" : "cosas"} por moderar en el muro de logros</span>
          <span aria-hidden>→</span>
        </Link>
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-sm capitalize" style={{ color: "var(--text-muted)" }}>{todayLabel}</p>
          <h1 className="font-display font-bold text-2xl" style={{ color: "var(--text-main)" }}>
            ¡Hola, {profile?.full_name?.split(" ")[0] ?? "crack"}! 👋
          </h1>
        </div>
        <StreakBadge streak={profile?.streak ?? 0} size="md" protector={estado?.protector} />
      </div>

      <InstalarApp className="mb-6 text-[var(--text-main)]" />

      {estado && <ProgresoDiario estado={estado} />}

      {/* XP Bar */}
      <div className="rounded-2xl p-5 shadow-sm border mb-6"
        style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
        <XPBar xp={profile?.xp ?? 0} />
      </div>

      {/* Curso */}
      <Link href="/ruta" className="block rounded-2xl p-5 mb-6 bg-accent-solid text-white font-bold hover:bg-accent-hover transition-colors">
        Continuar el curso «Finanzas para Empezar» →
      </Link>
      <Link href="/repaso" className="block rounded-2xl p-4 mb-6 border font-semibold text-center transition-colors"
        style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--accent-text)", color: "var(--text-main)" }}>
        {estado && estado.repasoHoy > 0 ? `Repaso: hoy tocan ${estado.repasoHoy} ejercicios →` : "Repasar lo aprendido →"}
      </Link>

      {/* Reto del día */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Flame className="w-5 h-5 text-accent fill-accent" />
          <h2 className="font-display font-bold text-lg" style={{ color: "var(--text-main)" }}>
            Reto del día
          </h2>
        </div>
        {todayChallenge ? (
          <ChallengeCard challenge={todayChallenge} completed={completedSet.has(todayChallenge.id)} />
        ) : (
          <div className="rounded-2xl p-8 border text-center"
            style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-mid)" }}>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>No hay reto programado para hoy.</p>
            <p className="text-xs mt-1" style={{ color: "var(--text-faint)" }}>¡Vuelve mañana!</p>
          </div>
        )}
      </section>

      {/* Retos de hábitos */}
      {habitChallenges && habitChallenges.length > 0 && (
        <section className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-purple-500" />
            <h2 className="font-display font-bold text-lg" style={{ color: "var(--text-main)" }}>
              Retos de hábitos
            </h2>
          </div>
          <div className="flex flex-col gap-3">
            {habitChallenges.map((challenge) => (
              <ChallengeCard
                key={challenge.id}
                challenge={challenge}
                completed={completedSet.has(challenge.id)}
                habitProgress={habitProgressMap[challenge.id] ?? 0}
              />
            ))}
          </div>
        </section>
      )}

      {/* Retos anteriores */}
      {recentChallenges && recentChallenges.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-accent" />
            <h2 className="font-display font-bold text-lg" style={{ color: "var(--text-main)" }}>
              Retos anteriores
            </h2>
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
