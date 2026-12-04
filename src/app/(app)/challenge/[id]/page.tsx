import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ChallengeClient from "./ChallengeClient";
import HabitClient from "./HabitClient";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ChallengePage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: challenge } = await supabase
    .from("challenges")
    .select("*, categories(*)")
    .eq("id", id)
    .single();

  if (!challenge) redirect("/dashboard");

  const { data: alreadyCompleted } = await supabase
    .from("user_challenges")
    .select("id, score")
    .eq("user_id", user.id)
    .eq("challenge_id", id)
    .maybeSingle();

  if (challenge.type === "habit") {
    const { data: logs } = await supabase
      .from("habit_logs")
      .select("*")
      .eq("user_id", user.id)
      .eq("challenge_id", id)
      .order("logged_at", { ascending: true });

    return (
      <HabitClient
        challenge={challenge}
        userId={user.id}
        logs={logs ?? []}
        alreadyCompleted={!!alreadyCompleted}
      />
    );
  }

  const { data: questions } = await supabase
    .from("questions")
    .select("*")
    .eq("challenge_id", id)
    .order("order_num", { ascending: true });

  return (
    <ChallengeClient
      challenge={challenge}
      questions={questions ?? []}
      userId={user.id}
      alreadyCompleted={!!alreadyCompleted}
      previousScore={alreadyCompleted?.score ?? null}
    />
  );
}
