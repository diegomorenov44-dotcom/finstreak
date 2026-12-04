import { createClient } from "@/lib/supabase/server";
import ChallengeForm from "../ChallengeForm";

export default async function NewChallengePage() {
  const supabase = await createClient();
  const { data: categories } = await supabase.from("categories").select("*").order("name");

  return (
    <div>
      <h1 className="font-display font-bold text-2xl text-gray-900 mb-8">Nuevo reto</h1>
      <ChallengeForm categories={categories ?? []} />
    </div>
  );
}
