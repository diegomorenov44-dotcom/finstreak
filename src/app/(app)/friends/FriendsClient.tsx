"use client";

import { useState } from "react";
import { enlaceInvitacion, textoInvitacion } from "@/lib/invitacion";
import { createClient } from "@/lib/supabase/client";
import { Pestanas } from "../logros/LogrosClient";
import { useRouter } from "next/navigation";
import { Search, UserPlus, Check, X, Trophy, Flame, Zap, Medal, Share2, Link2 } from "lucide-react";

interface RankingEntry {
  id: string; username: string; full_name: string | null;
  xp: number; streak: number; weekly_challenges: number;
}

interface PendingSender {
  id: string; username: string; full_name: string | null; friendshipId: string;
}

interface Props {
  userId: string; myUsername: string;
  ranking: RankingEntry[]; pendingSenders: PendingSender[];
  sentIds: string[]; friendIds: string[];
}

const medalColors = ["text-yellow-500", "text-gray-400", "text-amber-600"];
const medalBg = [
  "bg-yellow-50 border-yellow-200",
  "bg-gray-50 border-gray-200",
  "bg-amber-50 border-amber-200",
];

export default function FriendsClient({ userId, myUsername, ranking, pendingSenders, sentIds, friendIds }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [searchResults, setSearchResults] = useState<{ id: string; username: string; full_name: string | null }[]>([]);
  const [searching, setSearching] = useState(false);
  const [sentSet, setSentSet] = useState(new Set(sentIds));
  const [friendSet, setFriendSet] = useState(new Set(friendIds));
  const [pending, setPending] = useState(pendingSenders);

  const [copiado, setCopiado] = useState(false);

  function enlace() { return enlaceInvitacion(window.location.origin, myUsername); }

  async function invitar() {
    const url = enlace();
    const texto = textoInvitacion(url);
    if (navigator.share) {
      try { await navigator.share({ title: "FinStreak", text: texto }); return; } catch { /* cancelado: no abrimos nada más */ return; }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
  }

  async function copiarEnlace() {
    try { await navigator.clipboard.writeText(enlace()); setCopiado(true); setTimeout(() => setCopiado(false), 2500); } catch { /* sin portapapeles */ }
  }

  async function handleSearch() {
    if (!search.trim()) return;
    setSearching(true);
    const supabase = createClient();
    const { data } = await supabase.from("profiles").select("id, username, full_name")
      .ilike("username", `%${search.trim()}%`).neq("id", userId).limit(5);
    setSearchResults(data ?? []);
    setSearching(false);
  }

  async function sendRequest(friendId: string) {
    const supabase = createClient();
    await supabase.from("friendships").insert({ user_id: userId, friend_id: friendId, status: "pending" });
    setSentSet((prev) => new Set([...prev, friendId]));
  }

  async function acceptRequest(friendshipId: string, senderId: string) {
    const supabase = createClient();
    await supabase.from("friendships").update({ status: "accepted" }).eq("id", friendshipId);
    setFriendSet((prev) => new Set([...prev, senderId]));
    setPending((prev) => prev.filter((p) => p.friendshipId !== friendshipId));
    router.refresh();
  }

  async function rejectRequest(friendshipId: string) {
    const supabase = createClient();
    await supabase.from("friendships").delete().eq("id", friendshipId);
    setPending((prev) => prev.filter((p) => p.friendshipId !== friendshipId));
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Pestanas activa="amigos" />
      <h1 className="font-display font-bold text-2xl mb-2" style={{ color: "var(--text-main)" }}>
        Amigos y ranking
      </h1>
      <p className="text-sm mb-8" style={{ color: "var(--text-muted)" }}>Compite con tus amigos esta semana</p>

      {/* Solicitudes pendientes */}
      {pending.length > 0 && (
        <section className="mb-6">
          <h2 className="font-display font-semibold mb-3 flex items-center gap-2"
            style={{ color: "var(--text-secondary)" }}>
            <span className="w-5 h-5 bg-accent rounded-full text-white text-xs flex items-center justify-center font-bold">
              {pending.length}
            </span>
            Solicitudes pendientes
          </h2>
          <div className="flex flex-col gap-2">
            {pending.map((sender) => (
              <div key={sender.id} className="rounded-2xl px-4 py-3 border shadow-sm flex items-center justify-between"
                style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-navy flex items-center justify-center text-white font-bold text-sm">
                    {sender.full_name?.charAt(0).toUpperCase() ?? "?"}
                  </div>
                  <div>
                    <p className="font-semibold text-sm" style={{ color: "var(--text-main)" }}>{sender.full_name}</p>
                    <p className="text-xs" style={{ color: "var(--text-faint)" }}>@{sender.username}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => acceptRequest(sender.friendshipId, sender.id)}
                    className="w-8 h-8 rounded-full bg-green-100 hover:bg-green-200 text-accent flex items-center justify-center transition-colors">
                    <Check className="w-4 h-4" />
                  </button>
                  <button onClick={() => rejectRequest(sender.friendshipId)}
                    className="w-8 h-8 rounded-full bg-red-50 hover:bg-red-100 text-red-400 flex items-center justify-center transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Ranking semanal */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-5 h-5 text-yellow-500" />
          <h2 className="font-display font-bold text-lg" style={{ color: "var(--text-main)" }}>
            Ranking semanal
          </h2>
          <span className="text-xs ml-auto" style={{ color: "var(--text-faint)" }}>Últimos 7 días</span>
        </div>

        {ranking.length === 1 && ranking[0].id === userId ? (
          <div className="rounded-2xl p-8 border text-center"
            style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-mid)" }}>
            <p className="text-4xl mb-3">👥</p>
            <p className="font-display font-semibold" style={{ color: "var(--text-secondary)" }}>
              Aún no tienes amigos
            </p>
            <p className="text-sm mt-1" style={{ color: "var(--text-faint)" }}>
              Busca a alguien abajo para empezar a competir
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {ranking.map((entry, i) => {
              const isMe = entry.id === userId;
              const isTop3 = i < 3;
              return (
                <div key={entry.id}
                  className={`rounded-2xl px-4 py-4 border flex items-center gap-4 transition-all ${
                    isMe ? "bg-navy-deep border-white/10 text-white"
                    : isTop3 ? `${medalBg[i]} border`
                    : ""
                  }`}
                  style={!isMe && !isTop3 ? {
                    backgroundColor: "var(--card-bg)",
                    borderColor: "var(--border-light)",
                  } : undefined}>
                  <div className="w-8 text-center shrink-0">
                    {isTop3 ? (
                      <Medal className={`w-6 h-6 mx-auto ${isMe ? "text-yellow-400" : medalColors[i]}`} />
                    ) : (
                      <span className={`font-display font-bold text-lg ${isMe ? "text-gray-300" : ""}`}
                        style={!isMe ? { color: "var(--text-faint)" } : undefined}>
                        {i + 1}
                      </span>
                    )}
                  </div>

                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                    isMe ? "bg-accent-solid text-white" : "bg-gray-200 text-gray-600"
                  }`}>
                    {entry.full_name?.charAt(0).toUpperCase() ?? "?"}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold text-sm ${isMe ? "text-white" : ""}`}
                      style={!isMe ? { color: "var(--text-main)" } : undefined}>
                      {isMe ? "Tú" : entry.full_name ?? entry.username}
                    </p>
                    <p className="text-xs" style={{ color: isMe ? "#9ca3af" : "var(--text-faint)" }}>
                      @{entry.username}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-center">
                      <div className={`font-display font-bold text-lg ${isMe ? "text-accent" : ""}`}
                        style={!isMe ? { color: "var(--text-main)" } : undefined}>
                        {entry.weekly_challenges}
                      </div>
                      <div className="text-xs" style={{ color: "var(--text-faint)" }}>retos</div>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center gap-1 font-bold text-sm text-accent">
                        <Flame className="w-4 h-4 fill-accent" />{entry.streak}
                      </div>
                      <div className="text-xs" style={{ color: "var(--text-faint)" }}>racha</div>
                    </div>
                    <div className="text-center">
                      <div className={`flex items-center gap-1 font-bold text-sm ${isMe ? "text-gray-300" : ""}`}
                        style={!isMe ? { color: "var(--text-secondary)" } : undefined}>
                        <Zap className="w-4 h-4" />{entry.xp}
                      </div>
                      <div className="text-xs" style={{ color: "var(--text-faint)" }}>XP</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Buscar amigos */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <UserPlus className="w-5 h-5 text-accent" />
          <h2 className="font-display font-bold text-lg" style={{ color: "var(--text-main)" }}>
            Añadir amigos
          </h2>
        </div>

        <div className="flex gap-2 mb-4">
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder="Buscar por nombre de usuario..."
            className="flex-1 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors border"
            style={{
              backgroundColor: "var(--card-bg)",
              borderColor: "var(--border-mid)",
              color: "var(--text-main)",
            }} />
          <button onClick={handleSearch} disabled={searching}
            className="bg-accent-solid hover:bg-accent-hover text-white px-4 py-3 rounded-xl transition-colors">
            <Search className="w-5 h-5" />
          </button>
        </div>

        {searchResults.length > 0 && (
          <div className="flex flex-col gap-2">
            {searchResults.map((result) => {
              const isFriend = friendSet.has(result.id);
              const isSent = sentSet.has(result.id);
              return (
                <div key={result.id} className="rounded-2xl px-4 py-3 border shadow-sm flex items-center justify-between"
                  style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-navy flex items-center justify-center text-white font-bold text-sm">
                      {result.full_name?.charAt(0).toUpperCase() ?? "?"}
                    </div>
                    <div>
                      <p className="font-semibold text-sm" style={{ color: "var(--text-main)" }}>
                        {result.full_name}
                      </p>
                      <p className="text-xs" style={{ color: "var(--text-faint)" }}>@{result.username}</p>
                    </div>
                  </div>
                  {isFriend ? (
                    <span className="text-xs text-accent font-semibold flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" /> Amigos
                    </span>
                  ) : isSent ? (
                    <span className="text-xs font-medium" style={{ color: "var(--text-faint)" }}>
                      Solicitud enviada
                    </span>
                  ) : (
                    <button onClick={() => sendRequest(result.id)}
                      className="flex items-center gap-1.5 text-xs bg-accent-solid hover:bg-accent-hover text-white font-semibold px-3 py-1.5 rounded-lg transition-colors">
                      <UserPlus className="w-3.5 h-3.5" /> Añadir
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {searchResults.length === 0 && search && !searching && (
          <p className="text-center text-sm py-4" style={{ color: "var(--text-faint)" }}>
            No se encontró ningún usuario con ese nombre
          </p>
        )}

        {myUsername && (
          <div className="mt-6 rounded-2xl border p-4 text-center" style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" }}>
            <p className="font-semibold text-sm mb-1" style={{ color: "var(--text-main)" }}>Invita a tus amigos</p>
            <p className="text-xs mb-3" style={{ color: "var(--text-muted)" }}>Les mandas tu enlace y, cuando entren, os añadís como amigos.</p>
            <div className="flex gap-2 justify-center">
              <button onClick={invitar}
                className="flex items-center gap-1.5 text-sm bg-accent-solid hover:bg-accent-hover text-white font-semibold px-4 py-2 rounded-xl transition-colors">
                <Share2 className="w-4 h-4" /> Invitar por WhatsApp
              </button>
              <button onClick={copiarEnlace}
                className="flex items-center gap-1.5 text-sm font-semibold px-4 py-2 rounded-xl border transition-colors"
                style={{ borderColor: "var(--border-mid)", color: "var(--text-secondary)" }}>
                {copiado ? <Check className="w-4 h-4" /> : <Link2 className="w-4 h-4" />} {copiado ? "Copiado" : "Copiar enlace"}
              </button>
            </div>
          </div>
        )}

        <p className="text-xs mt-4 text-center" style={{ color: "var(--text-faint)" }}>
          Tu nombre de usuario es{" "}
          <span className="font-semibold" style={{ color: "var(--text-muted)" }}>@{myUsername}</span>
          {" "}— compártelo con tus amigos
        </p>
      </section>
    </div>
  );
}
