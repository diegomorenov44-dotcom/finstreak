"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { borrarInvitacion, leerInvitacion, limpiarUsuario } from "@/lib/invitacion";

type Estado =
  | { tipo: "nada" }
  | { tipo: "ofrecer"; id: string; usuario: string; nombre: string | null; aceptarId?: string }
  | { tipo: "hecho"; texto: string };

/**
 * Si el usuario llegó por un enlace de invitación (?invita=… o guardado en este navegador),
 * le ofrece añadir a quien le invitó. Por seguridad no se hace amigo a nadie sin su permiso:
 * se envía una solicitud que la otra persona acepta (o, si ya la había enviado ella, se acepta aquí).
 */
export default function InvitacionPendiente() {
  const router = useRouter();
  const [estado, setEstado] = useState<Estado>({ tipo: "nada" });
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    const deUrl = limpiarUsuario(new URLSearchParams(window.location.search).get("invita"));
    const usuario = deUrl ?? leerInvitacion();
    if (!usuario) return;
    let vivo = true;
    (async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: perfil } = await supabase.from("profiles").select("id, username, full_name").eq("username", usuario).maybeSingle();
      if (!perfil || perfil.id === user.id) { borrarInvitacion(); return; }
      const [{ data: mias }, { data: suyas }] = await Promise.all([
        supabase.from("friendships").select("id, status").eq("user_id", user.id).eq("friend_id", perfil.id),
        supabase.from("friendships").select("id, status").eq("user_id", perfil.id).eq("friend_id", user.id),
      ]);
      const todas = [...(mias ?? []), ...(suyas ?? [])];
      // Ya sois amigos o ya le enviaste solicitud: no hay nada que ofrecer.
      if (todas.some((f) => f.status === "accepted") || (mias ?? []).length) { borrarInvitacion(); return; }
      const suya = (suyas ?? []).find((f) => f.status === "pending");
      if (vivo) setEstado({ tipo: "ofrecer", id: perfil.id, usuario: perfil.username, nombre: perfil.full_name, aceptarId: suya?.id });
    })();
    return () => { vivo = false; };
  }, []);

  if (estado.tipo === "nada") return null;

  async function anadir() {
    if (estado.tipo !== "ofrecer") return;
    setOcupado(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setOcupado(false); return; }
    const { error } = estado.aceptarId
      ? await supabase.from("friendships").update({ status: "accepted" }).eq("id", estado.aceptarId)
      : await supabase.from("friendships").insert({ user_id: user.id, friend_id: estado.id, status: "pending" });
    borrarInvitacion();
    setOcupado(false);
    setEstado({
      tipo: "hecho",
      texto: error
        ? "No hemos podido enviar la solicitud. Búscalo en Amigos y ranking."
        : estado.aceptarId
          ? `¡Ya sois amigos @${estado.usuario} y tú!`
          : `Solicitud enviada a @${estado.usuario}. Cuando la acepte, os veréis en el ranking.`,
    });
    router.refresh();
  }

  function descartar() {
    borrarInvitacion();
    setEstado({ tipo: "nada" });
  }

  return (
    <div className="max-w-2xl mx-auto px-4 pt-4">
      <div className="rounded-2xl border px-4 py-3 flex items-center gap-3 shadow-sm"
        style={{ backgroundColor: "var(--card-bg)", borderColor: "var(--border-mid)" }}>
        {estado.tipo === "ofrecer" ? (
          <>
            <UserPlus className="w-5 h-5 shrink-0 text-accent" aria-hidden />
            <p className="text-sm flex-1" style={{ color: "var(--text-main)" }}>
              <strong>@{estado.usuario}</strong> te invitó a FinStreak. ¿Lo añades como amigo?
            </p>
            <button onClick={anadir} disabled={ocupado}
              className="text-xs bg-accent-solid hover:bg-accent-hover disabled:opacity-60 text-white font-semibold px-3 py-1.5 rounded-lg transition-colors">
              Añadir
            </button>
            <button onClick={descartar} aria-label="Ahora no" className="p-1" style={{ color: "var(--text-faint)" }}>
              <X className="w-4 h-4" />
            </button>
          </>
        ) : (
          <>
            <p className="text-sm flex-1" style={{ color: "var(--text-main)" }}>{estado.texto}</p>
            <button onClick={() => setEstado({ tipo: "nada" })} aria-label="Cerrar" className="p-1" style={{ color: "var(--text-faint)" }}>
              <X className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
