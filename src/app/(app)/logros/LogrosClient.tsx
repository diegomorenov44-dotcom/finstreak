"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, Clock, Flag, ImageOff, MoreHorizontal, Plus, ShieldBan, Trash2, Users, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  BUCKET, IDEAS_OBJETIVO, LIMITES, MOTIVOS, REACCIONES, TIPOS, haceCuanto, prepararFoto,
  type LogroVista, type MotivoDenuncia, type TipoLogro, type TipoReaccion,
} from "@/lib/logros";

export interface Sugerencia { tipo: TipoLogro; titulo: string }

interface Props {
  userId: string;
  yo: { username: string; full_name: string | null };
  logros: LogroVista[];
  sugerencias: Sugerencia[];
  tieneAmigos: boolean;
  disponible: boolean;
}

const tarjeta = { backgroundColor: "var(--card-bg)", borderColor: "var(--border-light)" };

export default function LogrosClient({ userId, yo, logros: iniciales, sugerencias, tieneAmigos, disponible }: Props) {
  const router = useRouter();
  const [logros, setLogros] = useState(iniciales);
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);

  async function reaccionar(l: LogroVista, tipo: TipoReaccion) {
    const supabase = createClient();
    const ya = l.mias.includes(tipo);
    // Respuesta inmediata en pantalla; si falla, se deshace.
    const cambiar = (signo: 1 | -1) =>
      setLogros((ls) => ls.map((x) => x.id !== l.id ? x : {
        ...x,
        reacciones: { ...x.reacciones, [tipo]: Math.max(0, x.reacciones[tipo] + signo) },
        mias: signo === 1 ? [...x.mias, tipo] : x.mias.filter((m) => m !== tipo),
      }));
    cambiar(ya ? -1 : 1);
    const { error } = ya
      ? await supabase.from("logro_reacciones").delete().eq("logro_id", l.id).eq("user_id", userId).eq("tipo", tipo)
      : await supabase.from("logro_reacciones").insert({ logro_id: l.id, user_id: userId, tipo });
    if (error) cambiar(ya ? 1 : -1);
  }

  async function borrar(l: LogroVista) {
    if (!confirm("¿Borrar este logro? No se puede deshacer.")) return;
    const supabase = createClient();
    if (l.foto_path) await supabase.storage.from(BUCKET).remove([l.foto_path]);
    const { error } = await supabase.from("logros").delete().eq("id", l.id);
    if (error) return setAviso("No se pudo borrar. Inténtalo más tarde.");
    setLogros((ls) => ls.filter((x) => x.id !== l.id));
  }

  async function bloquear(l: LogroVista) {
    const nombre = l.autor.full_name || `@${l.autor.username}`;
    if (!confirm(`¿Bloquear a ${nombre}? Dejaréis de ser amigos y no veréis los logros del otro.`)) return;
    const supabase = createClient();
    const { error } = await supabase.from("bloqueos").insert({ user_id: userId, bloqueado_id: l.user_id });
    if (error) return setAviso("No se pudo bloquear. Inténtalo más tarde.");
    await supabase.from("friendships").delete()
      .or(`and(user_id.eq.${userId},friend_id.eq.${l.user_id}),and(user_id.eq.${l.user_id},friend_id.eq.${userId})`);
    setLogros((ls) => ls.filter((x) => x.user_id !== l.user_id));
    setAviso(`Has bloqueado a ${nombre}.`);
    router.refresh();
  }

  async function denunciar(l: LogroVista, motivo: MotivoDenuncia) {
    const supabase = createClient();
    const { error } = await supabase.from("denuncias").insert({ logro_id: l.id, denunciante: userId, motivo });
    if (error && !error.message.includes("duplicate")) return setAviso("No se pudo enviar la denuncia. Inténtalo más tarde.");
    setLogros((ls) => ls.filter((x) => x.id !== l.id));
    setAviso("Gracias. Lo revisaremos y, mientras, ya no lo ves.");
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Pestanas activa="logros" />

      <div className="flex items-end justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display font-bold text-2xl" style={{ color: "var(--text-main)" }}>Muro de logros</h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Lo que conseguís tú y tus amigos. Solo lo veis vosotros.</p>
        </div>
        {disponible && !abierto && (
          <button onClick={() => setAbierto(true)}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-accent-solid text-white font-semibold text-sm px-4 py-2.5 hover:opacity-90">
            <Plus className="w-4 h-4" /> Compartir
          </button>
        )}
      </div>

      {aviso && (
        <p role="status" className="mb-4 rounded-xl px-4 py-3 text-sm border flex items-start justify-between gap-3" style={tarjeta}>
          <span style={{ color: "var(--text-secondary)" }}>{aviso}</span>
          <button onClick={() => setAviso(null)} aria-label="Cerrar aviso"><X className="w-4 h-4" style={{ color: "var(--text-faint)" }} /></button>
        </p>
      )}

      {!disponible ? (
        <Vacio emoji="🛠️" titulo="El muro de logros llega muy pronto" texto="Estamos terminando de prepararlo." />
      ) : (
        <>
          {abierto && (
            <Publicar
              userId={userId}
              yo={yo}
              sugerencias={sugerencias}
              alCerrar={() => setAbierto(false)}
              alPublicar={(l) => { setLogros((ls) => [l, ...ls]); setAbierto(false); setAviso(l.foto_path ? "¡Publicado! Tus amigos verán la foto cuando la revisemos (suele ser en el día)." : "¡Publicado! Tus amigos ya lo pueden ver."); }}
            />
          )}

          {!tieneAmigos && (
            <div className="rounded-2xl border p-4 mb-5 flex items-center gap-3" style={tarjeta}>
              <Users className="w-5 h-5 shrink-0" style={{ color: "var(--text-muted)" }} />
              <p className="text-sm flex-1" style={{ color: "var(--text-secondary)" }}>
                Tus logros solo los ven tus amigos. <Link href="/friends" className="underline font-semibold">Añade a alguien</Link> para animaros.
              </p>
            </div>
          )}

          {logros.length === 0 ? (
            <Vacio emoji="🏅" titulo="Todavía no hay logros" texto="Comparte el primero: una racha, un módulo terminado o un objetivo que hayas cumplido." />
          ) : (
            <ul className="flex flex-col gap-4">
              {logros.map((l) => (
                <Tarjeta key={l.id} l={l} mio={l.user_id === userId}
                  alReaccionar={(t) => reaccionar(l, t)} alBorrar={() => borrar(l)}
                  alBloquear={() => bloquear(l)} alDenunciar={(m) => denunciar(l, m)} />
              ))}
            </ul>
          )}
          <p className="text-xs text-center mt-8" style={{ color: "var(--text-faint)" }}>
            Antes de compartir, lee las <Link href="/normas" className="underline">normas del muro</Link>.
          </p>
        </>
      )}
    </div>
  );
}

export function Pestanas({ activa }: { activa: "logros" | "amigos" }) {
  const base = "flex-1 text-center rounded-lg py-2 text-sm font-semibold transition-colors";
  return (
    <nav className="flex gap-1 p-1 rounded-xl mb-6 border" style={tarjeta} aria-label="Comunidad">
      <Link href="/logros" aria-current={activa === "logros" ? "page" : undefined}
        className={`${base} ${activa === "logros" ? "bg-navy text-white" : ""}`}
        style={activa === "logros" ? undefined : { color: "var(--text-muted)" }}>🏅 Logros</Link>
      <Link href="/friends" aria-current={activa === "amigos" ? "page" : undefined}
        className={`${base} ${activa === "amigos" ? "bg-navy text-white" : ""}`}
        style={activa === "amigos" ? undefined : { color: "var(--text-muted)" }}>👥 Amigos y ranking</Link>
    </nav>
  );
}

function Vacio({ emoji, titulo, texto }: { emoji: string; titulo: string; texto: string }) {
  return (
    <div className="rounded-2xl p-8 border text-center" style={tarjeta}>
      <p className="text-4xl mb-3">{emoji}</p>
      <p className="font-display font-semibold" style={{ color: "var(--text-secondary)" }}>{titulo}</p>
      <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>{texto}</p>
    </div>
  );
}

function Tarjeta({ l, mio, alReaccionar, alBorrar, alBloquear, alDenunciar }: {
  l: LogroVista; mio: boolean;
  alReaccionar: (t: TipoReaccion) => void; alBorrar: () => void; alBloquear: () => void; alDenunciar: (m: MotivoDenuncia) => void;
}) {
  const [menu, setMenu] = useState(false);
  const [denunciando, setDenunciando] = useState(false);
  const t = TIPOS[l.tipo];
  const nombre = mio ? "Tú" : l.autor.full_name || `@${l.autor.username}`;

  return (
    <li className="rounded-2xl border shadow-sm overflow-hidden" style={tarjeta}>
      <div className="p-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-navy flex items-center justify-center text-white font-bold text-sm shrink-0">
            {(l.autor.full_name || l.autor.username || "?").charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-sm truncate" style={{ color: "var(--text-main)" }}>{nombre}</p>
            <p className="text-xs" style={{ color: "var(--text-faint)" }}>{t.emoji} {t.nombre} · {haceCuanto(l.created_at)}</p>
          </div>
          <div className="relative">
            <button onClick={() => { setMenu((m) => !m); setDenunciando(false); }} aria-label="Más opciones" aria-expanded={menu}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5">
              <MoreHorizontal className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
            </button>
            {menu && (
              <div className="absolute right-0 top-9 z-10 w-72 rounded-xl border shadow-lg p-1.5 text-sm" style={tarjeta}>
                {mio ? (
                  <button onClick={() => { setMenu(false); alBorrar(); }} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-black/5 text-red-600">
                    <Trash2 className="w-4 h-4" /> Borrar mi logro
                  </button>
                ) : denunciando ? (
                  <div>
                    <p className="px-3 pt-1 pb-2 text-xs font-semibold" style={{ color: "var(--text-muted)" }}>¿Qué pasa con este logro?</p>
                    {MOTIVOS.map((m) => (
                      <button key={m.id} onClick={() => { setMenu(false); alDenunciar(m.id); }}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-black/5" style={{ color: "var(--text-secondary)" }}>{m.nombre}</button>
                    ))}
                  </div>
                ) : (
                  <>
                    <button onClick={() => setDenunciando(true)} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-black/5" style={{ color: "var(--text-secondary)" }}>
                      <Flag className="w-4 h-4" /> Denunciar
                    </button>
                    <button onClick={() => { setMenu(false); alBloquear(); }} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-black/5 text-red-600">
                      <ShieldBan className="w-4 h-4" /> Bloquear a esta persona
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <p className="font-display font-bold text-lg mt-3 leading-snug" style={{ color: "var(--text-main)" }}>{l.titulo}</p>
        {l.texto && <p className="text-sm mt-1 whitespace-pre-line break-words" style={{ color: "var(--text-secondary)" }}>{l.texto}</p>}
        {mio && l.oculto && (
          <p className="text-xs mt-2 text-red-600">Oculto mientras lo revisamos por una denuncia.</p>
        )}
      </div>

      {l.fotoUrl && (l.foto_estado === "aprobada" || mio) && l.foto_estado !== "rechazada" && (
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element -- enlace firmado y temporal de Storage */}
          <img src={l.fotoUrl} alt={`Foto del logro: ${l.titulo}`} className="w-full max-h-[420px] object-cover" loading="lazy" />
          {mio && l.foto_estado === "pendiente" && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/70 text-white text-xs px-2.5 py-1">
              <Clock className="w-3.5 h-3.5" /> En revisión: de momento solo la ves tú
            </span>
          )}
        </div>
      )}
      {mio && l.foto_estado === "rechazada" && (
        <p className="mx-4 mb-2 inline-flex items-center gap-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
          <ImageOff className="w-3.5 h-3.5" /> La foto no cumplía las normas y no se muestra. El logro sí.
        </p>
      )}

      <div className="flex gap-2 px-4 pb-4 pt-1">
        {REACCIONES.map((r) => {
          const activa = l.mias.includes(r.id);
          return (
            <button key={r.id} onClick={() => alReaccionar(r.id)} aria-pressed={activa} title={r.nombre}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${activa ? "border-transparent bg-accent/15 font-semibold" : "hover:bg-black/5"}`}
              style={activa ? { color: "var(--text-main)" } : { borderColor: "var(--border-light)", color: "var(--text-secondary)" }}>
              <span aria-hidden>{r.emoji}</span>
              <span className="sr-only">{r.nombre}</span>
              {l.reacciones[r.id] > 0 && <span className="tabular-nums">{l.reacciones[r.id]}</span>}
            </button>
          );
        })}
      </div>
    </li>
  );
}

function Publicar({ userId, yo, sugerencias, alCerrar, alPublicar }: {
  userId: string; yo: { username: string; full_name: string | null }; sugerencias: Sugerencia[]; alCerrar: () => void; alPublicar: (l: LogroVista) => void;
}) {
  const [tipo, setTipo] = useState<TipoLogro>(sugerencias[0]?.tipo ?? "objetivo");
  const [titulo, setTitulo] = useState(sugerencias[0]?.titulo ?? "");
  const [texto, setTexto] = useState("");
  const [foto, setFoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [acepto, setAcepto] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function elegirFoto(f: File | undefined) {
    setError(null);
    if (!f) return;
    try {
      const blob = await prepararFoto(f);
      if (foto) URL.revokeObjectURL(foto.url);
      setFoto({ blob, url: URL.createObjectURL(blob) });
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo usar esa foto.");
    }
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (enviando) return;
    const t = titulo.trim();
    if (t.length < 3) return setError("Ponle un título (al menos 3 letras).");
    if (foto && !acepto) return setError("Confirma que la foto cumple las normas.");
    setEnviando(true);
    setError(null);
    const supabase = createClient();
    let foto_path: string | null = null;
    if (foto) {
      foto_path = `${userId}/${crypto.randomUUID()}.webp`;
      const { error: errSubida } = await supabase.storage.from(BUCKET).upload(foto_path, foto.blob, { contentType: "image/webp", upsert: false });
      if (errSubida) {
        setEnviando(false);
        return setError("No se pudo subir la foto. Prueba otra vez o publica sin foto.");
      }
    }
    const { data, error: err } = await supabase.from("logros")
      .insert({ user_id: userId, tipo, titulo: t, texto: texto.trim() || null, foto_path })
      .select().single();
    setEnviando(false);
    if (err || !data) {
      if (foto_path) await supabase.storage.from(BUCKET).remove([foto_path]);
      return setError(err?.message.includes("limite") ? "Has llegado al máximo de 10 logros al día. ¡Mañana más!" : "No se pudo publicar. Inténtalo más tarde.");
    }
    alPublicar({
      ...data,
      foto_estado: data.foto_estado ?? (foto_path ? "pendiente" : "sin"),
      autor: yo,
      fotoUrl: foto?.url ?? null,
      reacciones: { aplauso: 0, fuego: 0, fuerza: 0 },
      mias: [],
    } as LogroVista);
  }

  return (
    <form onSubmit={enviar} className="rounded-2xl border shadow-sm p-4 mb-6 space-y-4" style={tarjeta}>
      <div className="flex items-center justify-between">
        <p className="font-display font-bold" style={{ color: "var(--text-main)" }}>Comparte un logro</p>
        <button type="button" onClick={alCerrar} aria-label="Cerrar"><X className="w-5 h-5" style={{ color: "var(--text-faint)" }} /></button>
      </div>

      {sugerencias.length > 0 && (
        <div>
          <p className="text-xs font-semibold mb-2" style={{ color: "var(--text-muted)" }}>De lo que ya has hecho en FinStreak</p>
          <div className="flex flex-wrap gap-2">
            {sugerencias.map((s) => (
              <button type="button" key={s.titulo} onClick={() => { setTipo(s.tipo); setTitulo(s.titulo); }}
                className="rounded-full border px-3 py-1.5 text-xs hover:bg-black/5"
                style={{ borderColor: "var(--border-light)", color: "var(--text-secondary)" }}>
                {TIPOS[s.tipo].emoji} {s.titulo}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="text-xs font-semibold mb-2" style={{ color: "var(--text-muted)" }}>Tipo</p>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(TIPOS) as TipoLogro[]).map((k) => (
            <button type="button" key={k} onClick={() => setTipo(k)} aria-pressed={tipo === k}
              className={`rounded-xl border px-3 py-2 text-sm text-left ${tipo === k ? "border-transparent bg-navy text-white font-semibold" : "hover:bg-black/5"}`}
              style={tipo === k ? undefined : { borderColor: "var(--border-light)", color: "var(--text-secondary)" }}>
              {TIPOS[k].emoji} {TIPOS[k].nombre}
            </button>
          ))}
        </div>
      </div>

      <label className="block">
        <span className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>Título</span>
        <input value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={LIMITES.titulo} required
          placeholder="Ej.: He ahorrado mi primer mes de colchón"
          className="mt-1 w-full rounded-xl border px-3 py-2.5 text-sm bg-transparent" style={{ borderColor: "var(--border-mid)", color: "var(--text-main)" }} />
      </label>
      {tipo === "objetivo" && !titulo && (
        <div className="flex flex-wrap gap-1.5 -mt-2">
          {IDEAS_OBJETIVO.map((i) => (
            <button type="button" key={i} onClick={() => setTitulo(i)} className="text-xs underline" style={{ color: "var(--text-muted)" }}>{i}</button>
          ))}
        </div>
      )}

      <label className="block">
        <span className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>Cuéntalo (opcional)</span>
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={LIMITES.texto} rows={3}
          placeholder="Cómo lo has conseguido o qué te ha costado. Sin cifras de tus cuentas."
          className="mt-1 w-full rounded-xl border px-3 py-2.5 text-sm bg-transparent resize-none" style={{ borderColor: "var(--border-mid)", color: "var(--text-main)" }} />
        <span className="block text-right text-xs" style={{ color: "var(--text-faint)" }}>{texto.length}/{LIMITES.texto}</span>
      </label>

      <div>
        <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => elegirFoto(e.target.files?.[0])} />
        {foto ? (
          <div className="relative rounded-xl overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element -- vista previa local */}
            <img src={foto.url} alt="Vista previa de la foto" className="w-full max-h-72 object-cover" />
            <button type="button" onClick={() => { URL.revokeObjectURL(foto.url); setFoto(null); setAcepto(false); }}
              className="absolute right-2 top-2 rounded-full bg-black/70 text-white p-1.5" aria-label="Quitar la foto"><X className="w-4 h-4" /></button>
          </div>
        ) : (
          <button type="button" onClick={() => input.current?.click()}
            className="w-full rounded-xl border-2 border-dashed py-4 text-sm inline-flex items-center justify-center gap-2 hover:bg-black/5"
            style={{ borderColor: "var(--border-mid)", color: "var(--text-muted)" }}>
            <Camera className="w-4 h-4" /> Añadir una foto (opcional)
          </button>
        )}
        {foto && (
          <label className="mt-3 flex items-start gap-2 text-xs" style={{ color: "var(--text-secondary)" }}>
            <input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} className="mt-0.5" />
            <span>
              En la foto no salen caras, tu casa o tu colegio, documentos, extractos ni cifras de tus cuentas.
              La revisaremos antes de que la vean tus amigos. <Link href="/normas" className="underline">Normas</Link>
            </span>
          </label>
        )}
      </div>

      {error && <p className="text-sm text-red-600" role="alert">{error}</p>}

      <div className="flex justify-end gap-2">
        <button type="button" onClick={alCerrar} className="rounded-xl px-4 py-2.5 text-sm font-semibold" style={{ color: "var(--text-muted)" }}>Cancelar</button>
        <button type="submit" disabled={enviando}
          className="rounded-xl bg-accent-solid text-white font-semibold text-sm px-5 py-2.5 disabled:opacity-60">
          {enviando ? "Publicando…" : "Publicar"}
        </button>
      </div>
    </form>
  );
}
