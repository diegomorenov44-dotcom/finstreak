import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import StreakBadge from "@/components/StreakBadge";
import XPBar from "@/components/XPBar";
import MetaDiaria from "@/components/MetaDiaria";
import { leerEstado } from "@/lib/curso/aprendizaje";
import NewsletterToggle from "@/components/NewsletterToggle";
import RecordatorioRacha from "@/components/RecordatorioRacha";
import Vitrina from "@/components/Vitrina";
import { leerInsignias } from "@/lib/insigniasServidor";
import EliminarCuenta from "@/components/EliminarCuenta";
import VerVideoBienvenida from "@/components/VerVideoBienvenida";
import { Trophy, CheckCircle, Calendar } from "lucide-react";

function getLevel(xp: number) {
  return Math.floor(xp / 100) + 1;
}

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  const [estado, insignias] = await Promise.all([leerEstado(supabase), leerInsignias(supabase, user.id, profile?.streak ?? 0)]);
  const { data: completedChallenges } = await supabase
    .from("user_challenges")
    .select("*, challenges(title, difficulty, xp_reward)")
    .eq("user_id", user.id)
    .order("completed_at", { ascending: false })
    .limit(10);

  const totalCompleted = completedChallenges?.length ?? 0;
  const totalXP = profile?.xp ?? 0;
  const level = getLevel(totalXP);

  const difficultyLabel: Record<string, string> = {
    basico: "Básico",
    intermedio: "Intermedio",
    avanzado: "Avanzado",
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Avatar y nombre */}
      <div className="bg-navy-deep rounded-3xl p-6 text-white mb-6 border border-white/5">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-accent-solid flex items-center justify-center text-2xl font-bold shadow-lg shadow-accent/30">
            {profile?.full_name?.charAt(0).toUpperCase() ?? "?"}
          </div>
          <div>
            <h1 className="font-display font-bold text-xl">{profile?.full_name}</h1>
            <p className="text-gray-400 text-sm">@{profile?.username}</p>
          </div>
          <div className="ml-auto">
            <StreakBadge streak={profile?.streak ?? 0} size="md" protector={estado?.protector} />
          </div>
        </div>
        <XPBar xp={totalXP} />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { icon: <Trophy className="w-5 h-5 text-accent" />, value: level, label: "Nivel" },
          { icon: <CheckCircle className="w-5 h-5 text-accent" />, value: totalCompleted, label: "Retos" },
          { icon: <Calendar className="w-5 h-5 text-blue-500" />, value: `${profile?.streak ?? 0}🔥`, label: "Racha" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl p-4 border shadow-sm text-center"
            style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
            <div className="flex justify-center mb-2">{stat.icon}</div>
            <div className="font-display font-bold text-2xl" style={{ color: "var(--text-main)" }}>
              {stat.value}
            </div>
            <div className="text-xs mt-0.5" style={{ color: "var(--text-faint)" }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {insignias && <Vitrina estado={insignias} />}

      {estado && <MetaDiaria inicial={estado.meta} />}
      {estado && (
        <p className="text-xs -mt-5 mb-8" style={{ color: "var(--text-muted)" }}>
          Protector de racha: {estado.protector ? "listo. Si un día no puedes, tu racha sigue (1 gratis por semana)." : "usado esta semana. Se recarga el lunes."}
        </p>
      )}

      <RecordatorioRacha />

      <NewsletterToggle userId={user.id} initial={profile?.newsletter_optin === true} />

      {/* Historial */}
      <section>
        <h2 className="font-display font-bold text-lg mb-4" style={{ color: "var(--text-main)" }}>
          Historial de retos
        </h2>
        {completedChallenges && completedChallenges.length > 0 ? (
          <div className="flex flex-col gap-3">
            {completedChallenges.map((uc) => (
              <div key={uc.id} className="rounded-2xl p-4 border shadow-sm flex items-center gap-3"
                style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
                <div className="w-9 h-9 rounded-xl bg-green-100 flex items-center justify-center shrink-0">
                  <CheckCircle className="w-5 h-5 text-accent" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate" style={{ color: "var(--text-main)" }}>
                    {(uc.challenges as { title: string } | null)?.title ?? "Reto"}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: "var(--text-faint)" }}>
                    {difficultyLabel[(uc.challenges as { difficulty: string } | null)?.difficulty ?? "basico"]} ·{" "}
                    {format(new Date(uc.completed_at), "d MMM yyyy", { locale: es })}
                  </p>
                </div>
                <div className="text-accent font-bold text-sm shrink-0">
                  +{(uc.challenges as { xp_reward: number } | null)?.xp_reward ?? 0} XP
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl p-8 border text-center"
            style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>Aún no has completado ningún reto.</p>
            <p className="text-xs mt-1" style={{ color: "var(--text-faint)" }}>¡Ve al inicio y empieza hoy!</p>
          </div>
        )}
      </section>

      <VerVideoBienvenida />

      <EliminarCuenta />
    </div>
  );
}
