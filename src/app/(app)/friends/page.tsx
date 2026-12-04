import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import FriendsClient from "./FriendsClient";

export default async function FriendsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, username, full_name, xp, streak")
    .eq("id", user.id)
    .single();

  // Amigos aceptados
  const { data: friendships } = await supabase
    .from("friendships")
    .select("id, user_id, friend_id, status")
    .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`)
    .eq("status", "accepted");

  // Solicitudes pendientes recibidas
  const { data: pendingReceived } = await supabase
    .from("friendships")
    .select("id, user_id")
    .eq("friend_id", user.id)
    .eq("status", "pending");

  // IDs de amigos
  const friendIds = (friendships ?? []).map((f) =>
    f.user_id === user.id ? f.friend_id : f.user_id
  );

  // Perfiles de amigos con XP semanal
  let friendProfiles: {
    id: string; username: string; full_name: string | null;
    xp: number; streak: number; weekly_challenges: number;
  }[] = [];

  if (friendIds.length > 0) {
    const { data: fp } = await supabase
      .from("profiles")
      .select("id, username, full_name, xp, streak")
      .in("id", friendIds);

    // eslint-disable-next-line react-hooks/purity -- server component, se ejecuta por petición
    const oneWeekAgo = new Date(Date.now() - 7 * 86400000).toISOString();
    const { data: weeklyData } = await supabase
      .from("user_challenges")
      .select("user_id")
      .in("user_id", [...friendIds, user.id])
      .gte("completed_at", oneWeekAgo);

    const weeklyCounts: Record<string, number> = {};
    for (const w of weeklyData ?? []) {
      weeklyCounts[w.user_id] = (weeklyCounts[w.user_id] ?? 0) + 1;
    }

    const { data: myWeekly } = await supabase
      .from("user_challenges")
      .select("id")
      .eq("user_id", user.id)
      .gte("completed_at", oneWeekAgo);

    const myWeeklyCount = myWeekly?.length ?? 0;

    // Incluir al propio usuario en el ranking
    const allProfiles = [
      { ...(profile!), weekly_challenges: myWeeklyCount },
      ...(fp ?? []).map((p) => ({ ...p, weekly_challenges: weeklyCounts[p.id] ?? 0 })),
    ];

    friendProfiles = allProfiles.sort((a, b) => {
      if (b.weekly_challenges !== a.weekly_challenges) return b.weekly_challenges - a.weekly_challenges;
      return b.xp - a.xp;
    });
  } else {
    friendProfiles = [{ ...(profile!), weekly_challenges: 0 }];
  }

  // Perfiles de quienes enviaron solicitud pendiente
  const pendingSenderIds = (pendingReceived ?? []).map((p) => p.user_id);
  let pendingSenders: { id: string; username: string; full_name: string | null }[] = [];
  if (pendingSenderIds.length > 0) {
    const { data } = await supabase
      .from("profiles")
      .select("id, username, full_name")
      .in("id", pendingSenderIds);
    pendingSenders = data ?? [];
  }

  const sentIds = new Set(
    (await supabase.from("friendships").select("friend_id").eq("user_id", user.id)).data?.map((f) => f.friend_id) ?? []
  );

  return (
    <FriendsClient
      userId={user.id}
      myUsername={profile?.username ?? ""}
      ranking={friendProfiles}
      pendingSenders={pendingSenders.map((s) => ({
        ...s,
        friendshipId: (pendingReceived ?? []).find((p) => p.user_id === s.id)?.id ?? "",
      }))}
      sentIds={Array.from(sentIds)}
      friendIds={friendIds}
    />
  );
}
