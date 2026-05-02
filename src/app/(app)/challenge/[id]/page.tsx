import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ChallengeClient from "./ChallengeClient";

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

  const { data: questions } = await supabase
    .from("questions")
    .select("*")
    .eq("challenge_id", id)
    .order("order_num", { ascending: true });

  const { data: alreadyCompleted } = await supabase
    .from("user_challenges")
    .select("id, score")
    .eq("user_id", user.id)
    .eq("challenge_id", id)
    .maybeSingle();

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
