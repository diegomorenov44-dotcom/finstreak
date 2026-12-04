import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import ChallengeForm from "../../ChallengeForm";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function EditChallengePage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: challenge }, { data: questions }, { data: categories }] = await Promise.all([
    supabase.from("challenges").select("*").eq("id", id).single(),
    supabase.from("questions").select("*").eq("challenge_id", id).order("order_num"),
    supabase.from("categories").select("*").order("name"),
  ]);

  if (!challenge) redirect("/admin/challenges");

  return (
    <div>
      <h1 className="font-display font-bold text-2xl text-gray-900 mb-8">Editar reto</h1>
      <ChallengeForm
        categories={categories ?? []}
        challenge={challenge}
        questions={questions ?? []}
      />
    </div>
  );
}
