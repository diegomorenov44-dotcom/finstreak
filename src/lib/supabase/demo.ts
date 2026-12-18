/**
 * Modo demo LOCAL: un cliente Supabase falso, en memoria, con un usuario inventado (racha, XP, amigos, progreso).
 * Sirve para grabar vídeos y enseñar la app sin tocar la base de datos real.
 *
 * Solo se activa si se cumplen las dos cosas:
 *   1. La variable NEXT_PUBLIC_DEMO_LOCAL=1 (en .env.local o en la línea de comandos; nunca en Vercel).
 *   2. No se está en Vercel (servidor) y la página se abre desde localhost (navegador).
 * Nada de lo que se hace aquí sale del ordenador: las escrituras se quedan en memoria y se pierden al reiniciar.
 */

type Fila = Record<string, unknown>;

const LOCALES = new Set(["localhost", "127.0.0.1", "[::1]"]);

export function demoActivo(host?: string | null): boolean {
  if (process.env.NEXT_PUBLIC_DEMO_LOCAL !== "1") return false;
  if (process.env.VERCEL) return false;
  if (typeof window !== "undefined") return LOCALES.has(window.location.hostname);
  if (host) return LOCALES.has(host.split(":")[0]) || host.startsWith("[::1]");
  return true;
}

// ---------- Datos inventados ----------

const YO = "demo-0000-lucia";
const hoy = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
const haceDias = (n: number) => new Date(Date.now() - n * 86400000).toISOString();
const fechaDias = (n: number) => haceDias(n).slice(0, 10);

const LECCIONES_HECHAS = [
  ...Array.from({ length: 16 }, (_, i) => `m01-l${String(i + 1).padStart(2, "0")}`),
  "m02-l01", "m02-l02", "m02-l03",
];

function datosIniciales(): Record<string, Fila[]> {
  const n = LECCIONES_HECHAS.length;
  return {
    profiles: [
      { id: YO, username: "lucia_ahorra", full_name: "Lucía Martín", avatar_url: null, xp: 1480, streak: 12, last_activity_date: fechaDias(1), created_at: haceDias(20), daily_goal: 1, newsletter_optin: false, is_admin: false },
      { id: "demo-amigo-1", username: "marcos.inv", full_name: "Marcos Gil", avatar_url: null, xp: 2210, streak: 21, created_at: haceDias(40) },
      { id: "demo-amigo-2", username: "irene_finanzas", full_name: "Irene Soto", avatar_url: null, xp: 1325, streak: 9, created_at: haceDias(30) },
      { id: "demo-amigo-3", username: "dani_ahorra", full_name: "Dani Ruiz", avatar_url: null, xp: 860, streak: 4, created_at: haceDias(15) },
      { id: "demo-amigo-4", username: "sara.presupuesto", full_name: "Sara Vidal", avatar_url: null, xp: 540, streak: 2, created_at: haceDias(10) },
    ],
    friendships: [
      { id: "demo-f1", user_id: YO, friend_id: "demo-amigo-1", status: "accepted", created_at: haceDias(18) },
      { id: "demo-f2", user_id: "demo-amigo-2", friend_id: YO, status: "accepted", created_at: haceDias(15) },
      { id: "demo-f3", user_id: YO, friend_id: "demo-amigo-3", status: "accepted", created_at: haceDias(9) },
      { id: "demo-f4", user_id: "demo-amigo-4", friend_id: YO, status: "pending", created_at: haceDias(1) },
    ],
    lesson_progress: LECCIONES_HECHAS.map((id, i) => ({
      user_id: YO, lesson_id: id, convalidada: false, completed_at: haceDias(Math.max(1, Math.round(((n - i) * 12) / n))),
    })),
    categories: [
      { id: "demo-cat-1", name: "Ahorro", icon: "🐷", color: "#c9a84c", description: null },
      { id: "demo-cat-2", name: "Presupuesto", icon: "📊", color: "#3b82f6", description: null },
    ],
    challenges: [
      { id: "demo-reto-hoy", title: "¿Cuánto es tu fondo de emergencia?", description: "Tres preguntas rápidas sobre el colchón.", content: "", difficulty: "basico", category_id: "demo-cat-1", xp_reward: 30, scheduled_date: hoy(), created_at: haceDias(1), type: "quiz", habit_target: null, habit_unit: null, habit_duration_days: null },
      { id: "demo-reto-2", title: "La regla 50/30/20", description: "Reparte un sueldo de ejemplo.", content: "", difficulty: "basico", category_id: "demo-cat-2", xp_reward: 30, scheduled_date: fechaDias(1), created_at: haceDias(2), type: "quiz", habit_target: null, habit_unit: null, habit_duration_days: null },
      { id: "demo-reto-3", title: "Lee tu nómina", description: "Bruto, neto y retenciones.", content: "", difficulty: "intermedio", category_id: "demo-cat-2", xp_reward: 40, scheduled_date: fechaDias(2), created_at: haceDias(3), type: "quiz", habit_target: null, habit_unit: null, habit_duration_days: null },
      { id: "demo-habito-1", title: "Apunta tus gastos 7 días", description: "Un minuto al día.", content: "", difficulty: "basico", category_id: "demo-cat-2", xp_reward: 50, scheduled_date: null, created_at: haceDias(10), type: "habit", habit_target: 7, habit_unit: "días", habit_duration_days: 7 },
    ],
    questions: [
      { id: "demo-q1", challenge_id: "demo-reto-hoy", question: "¿Para qué sirve un fondo de emergencia?", option_a: "Para invertir en bolsa", option_b: "Para imprevistos sin endeudarte", option_c: "Para las vacaciones", option_d: "Para pagar la tarjeta", correct_answer: "b", explanation: "Es dinero apartado para imprevistos: una avería, un mes sin ingresos…", order_num: 1 },
      { id: "demo-q2", challenge_id: "demo-reto-hoy", question: "¿Dónde conviene tenerlo?", option_a: "En una cuenta disponible", option_b: "En criptomonedas", option_c: "En acciones", option_d: "En un plan de pensiones", correct_answer: "a", explanation: "Tiene que estar a mano y sin riesgo de perder valor.", order_num: 2 },
      { id: "demo-q3", challenge_id: "demo-reto-hoy", question: "Una referencia habitual para el tamaño es…", option_a: "Una semana de gastos", option_b: "Entre 3 y 6 meses de gastos", option_c: "Dos años de sueldo", option_d: "No hace falta", correct_answer: "b", explanation: "Es una referencia educativa; depende de cada situación.", order_num: 3 },
    ],
    user_challenges: [
      { id: "demo-uc1", user_id: YO, challenge_id: "demo-reto-2", score: 3, completed_at: haceDias(1) },
      { id: "demo-uc2", user_id: YO, challenge_id: "demo-reto-3", score: 2, completed_at: haceDias(2) },
      { id: "demo-uc3", user_id: "demo-amigo-1", challenge_id: "demo-reto-2", score: 3, completed_at: haceDias(1) },
      { id: "demo-uc4", user_id: "demo-amigo-1", challenge_id: "demo-reto-3", score: 3, completed_at: haceDias(2) },
      { id: "demo-uc5", user_id: "demo-amigo-2", challenge_id: "demo-reto-2", score: 2, completed_at: haceDias(3) },
    ],
    habit_logs: [
      { id: "demo-h1", user_id: YO, challenge_id: "demo-habito-1", value: 1, logged_at: haceDias(3), notes: null },
      { id: "demo-h2", user_id: YO, challenge_id: "demo-habito-1", value: 1, logged_at: haceDias(2), notes: null },
      { id: "demo-h3", user_id: YO, challenge_id: "demo-habito-1", value: 1, logged_at: haceDias(1), notes: null },
    ],
    repaso_programado: [],
    logros: [
      { id: "demo-logro-1", user_id: "demo-amigo-1", tipo: "objetivo", titulo: "He ahorrado mi primer mes de colchón", texto: "Transferencia automática el día de cobro y ni me he enterado. A por el segundo.", foto_path: "demo/hucha.webp", foto_estado: "aprobada", oculto: false, created_at: haceDias(0.1) },
      { id: "demo-logro-2", user_id: "demo-amigo-2", tipo: "modulo", titulo: "He terminado el módulo 2: Presupuesto y regla 50/30/20", texto: null, foto_path: null, foto_estado: "sin", oculto: false, created_at: haceDias(0.8) },
      { id: "demo-logro-3", user_id: YO, tipo: "modulo", titulo: "He terminado el módulo 1: Cómo funciona el dinero y tu cabeza", texto: "Primer diploma. Lo que más me ha servido: separar ingreso, gasto y ahorro.", foto_path: "demo/diploma.webp", foto_estado: "aprobada", oculto: false, created_at: haceDias(1.5) },
      { id: "demo-logro-4", user_id: "demo-amigo-3", tipo: "objetivo", titulo: "Un mes apuntando todos mis gastos", texto: "Descubierto: 38 € en cafés. Ahora llevo termo.", foto_path: "demo/libreta.webp", foto_estado: "aprobada", oculto: false, created_at: haceDias(2.2) },
      { id: "demo-logro-5", user_id: "demo-amigo-1", tipo: "racha", titulo: "¡21 días seguidos aprendiendo!", texto: null, foto_path: null, foto_estado: "sin", oculto: false, created_at: haceDias(4) },
    ],
    logro_reacciones: [
      { logro_id: "demo-logro-1", user_id: "demo-amigo-2", tipo: "aplauso" },
      { logro_id: "demo-logro-1", user_id: "demo-amigo-3", tipo: "fuego" },
      { logro_id: "demo-logro-2", user_id: YO, tipo: "fuerza" },
      { logro_id: "demo-logro-3", user_id: "demo-amigo-1", tipo: "aplauso" },
      { logro_id: "demo-logro-3", user_id: "demo-amigo-2", tipo: "aplauso" },
      { logro_id: "demo-logro-3", user_id: "demo-amigo-3", tipo: "fuego" },
      { logro_id: "demo-logro-4", user_id: YO, tipo: "aplauso" },
      { logro_id: "demo-logro-4", user_id: "demo-amigo-1", tipo: "fuerza" },
      { logro_id: "demo-logro-5", user_id: "demo-amigo-2", tipo: "fuego" },
    ],
    bloqueos: [],
    denuncias: [],
  };
}

// Una sola «base de datos» por proceso (servidor) o por pestaña (navegador).
const g = globalThis as unknown as { __finstreakDemo?: Record<string, Fila[]> };
function db(): Record<string, Fila[]> {
  if (!g.__finstreakDemo) g.__finstreakDemo = datosIniciales();
  return g.__finstreakDemo;
}

// ---------- Constructor de consultas (subconjunto de PostgREST) ----------

type Filtro = (f: Fila) => boolean;
type Res = { data: unknown; error: null | { message: string }; count?: number | null };

const comparar = (a: unknown, b: unknown) => (String(a ?? "") < String(b ?? "") ? -1 : String(a ?? "") > String(b ?? "") ? 1 : 0);

function parsearOr(expr: string): Filtro {
  const partes = expr.split(",").map((p) => {
    const [col, op, ...resto] = p.split(".");
    const val = resto.join(".");
    return (f: Fila) => (op === "eq" ? String(f[col]) === val : op === "neq" ? String(f[col]) !== val : false);
  });
  return (f) => partes.some((t) => t(f));
}

class Consulta implements PromiseLike<Res> {
  private filtros: Filtro[] = [];
  private orden: { col: string; asc: boolean }[] = [];
  private tope: number | null = null;
  private joins: { tabla: string; clave: string }[] = [];
  private modo: "select" | "insert" | "update" | "delete" = "select";
  private payload: Fila | Fila[] | null = null;
  private unico: "single" | "maybe" | null = null;
  private soloCuenta = false;
  private conCuenta = false;

  constructor(private tabla: string) {}

  select(cols = "*", opts?: { count?: string; head?: boolean }) {
    for (const m of cols.matchAll(/([a-z_]+)\(/g)) {
      const t = m[1];
      this.joins.push({ tabla: t, clave: t === "categories" ? "category_id" : t === "challenges" ? "challenge_id" : `${t.replace(/s$/, "")}_id` });
    }
    if (opts?.count) this.conCuenta = true;
    if (opts?.head) this.soloCuenta = true;
    return this;
  }
  insert(v: Fila | Fila[]) { this.modo = "insert"; this.payload = v; return this; }
  upsert(v: Fila | Fila[]) { return this.insert(v); }
  update(v: Fila) { this.modo = "update"; this.payload = v; return this; }
  delete() { this.modo = "delete"; return this; }

  eq(c: string, v: unknown) { this.filtros.push((f) => String(f[c]) === String(v)); return this; }
  neq(c: string, v: unknown) { this.filtros.push((f) => String(f[c]) !== String(v)); return this; }
  gt(c: string, v: unknown) { this.filtros.push((f) => comparar(f[c], v) > 0); return this; }
  gte(c: string, v: unknown) { this.filtros.push((f) => comparar(f[c], v) >= 0); return this; }
  lt(c: string, v: unknown) { this.filtros.push((f) => comparar(f[c], v) < 0); return this; }
  lte(c: string, v: unknown) { this.filtros.push((f) => comparar(f[c], v) <= 0); return this; }
  in(c: string, vs: unknown[]) { const s = new Set(vs.map(String)); this.filtros.push((f) => s.has(String(f[c]))); return this; }
  is(c: string, v: unknown) { this.filtros.push((f) => (v === null ? f[c] == null : f[c] === v)); return this; }
  ilike(c: string, patron: string) {
    const re = new RegExp("^" + patron.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*") + "$", "i");
    this.filtros.push((f) => re.test(String(f[c] ?? "")));
    return this;
  }
  not(c: string, op: string, v: unknown) {
    if (op === "is") this.filtros.push((f) => (v === null ? f[c] != null : f[c] !== v));
    else if (op === "in") { const s = new Set(String(v).replace(/[()]/g, "").split(",")); this.filtros.push((f) => !s.has(String(f[c]))); }
    else this.filtros.push((f) => String(f[c]) !== String(v));
    return this;
  }
  or(expr: string) { this.filtros.push(parsearOr(expr)); return this; }
  order(col: string, opts?: { ascending?: boolean }) { this.orden.push({ col, asc: opts?.ascending !== false }); return this; }
  limit(n: number) { this.tope = n; return this; }
  single() { this.unico = "single"; return this; }
  maybeSingle() { this.unico = "maybe"; return this; }

  private ejecutar(): Res {
    const base = db();
    const filas = (base[this.tabla] ??= []);
    const pasa = (f: Fila) => this.filtros.every((t) => t(f));

    if (this.modo === "insert") {
      const nuevas = (Array.isArray(this.payload) ? this.payload : [this.payload ?? {}]).map((p) => ({
        id: `demo-${this.tabla}-${Math.random().toString(36).slice(2, 9)}`, created_at: new Date().toISOString(), ...p,
      }));
      filas.push(...nuevas);
      return this.cerrar(nuevas);
    }
    if (this.modo === "update") {
      const tocadas = filas.filter(pasa);
      tocadas.forEach((f) => Object.assign(f, this.payload));
      return this.cerrar(tocadas);
    }
    if (this.modo === "delete") {
      base[this.tabla] = filas.filter((f) => !pasa(f));
      return { data: null, error: null };
    }

    let out = filas.filter(pasa);
    if (this.soloCuenta) return { data: null, error: null, count: out.length };
    for (const o of [...this.orden].reverse()) out = [...out].sort((a, b) => comparar(a[o.col], b[o.col]) * (o.asc ? 1 : -1));
    const total = out.length;
    if (this.tope !== null) out = out.slice(0, this.tope);
    out = out.map((f) => {
      const copia: Fila = { ...f };
      for (const j of this.joins) copia[j.tabla] = (base[j.tabla] ?? []).find((x) => x.id === f[j.clave]) ?? null;
      return copia;
    });
    const r = this.cerrar(out);
    if (this.conCuenta) r.count = total;
    return r;
  }

  private cerrar(filas: Fila[]): Res {
    if (this.unico === "single") return filas.length === 1 ? { data: filas[0], error: null } : { data: null, error: { message: "demo: no rows" } };
    if (this.unico === "maybe") return { data: filas[0] ?? null, error: null };
    return { data: filas, error: null };
  }

  then<A = Res, B = never>(ok?: ((v: Res) => A | PromiseLike<A>) | null, ko?: ((e: unknown) => B | PromiseLike<B>) | null): PromiseLike<A | B> {
    return Promise.resolve().then(() => this.ejecutar()).then(ok, ko);
  }
}

// ---------- Funciones RPC ----------

function rpc(nombre: string, args: Fila = {}): Promise<Res> {
  const base = db();
  const yo = base.profiles.find((p) => p.id === YO)!;
  switch (nombre) {
    case "mi_estado_aprendizaje": {
      const hoyS = hoy();
      const hoyN = base.lesson_progress.filter((l) => String(l.completed_at).slice(0, 10) === hoyS).length;
      return Promise.resolve({ data: { meta: yo.daily_goal ?? 1, lecciones_hoy: hoyN, repaso_hoy: 0, protector: true }, error: null });
    }
    case "completar_leccion": {
      const id = String(args.p_lesson_id);
      const ya = base.lesson_progress.some((l) => l.lesson_id === id);
      if (ya) return Promise.resolve({ data: 0, error: null });
      base.lesson_progress.push({ user_id: YO, lesson_id: id, convalidada: false, completed_at: new Date().toISOString() });
      const xp = 20 + 5 * Number(args.p_aciertos ?? 0);
      yo.xp = Number(yo.xp) + xp;
      if (yo.last_activity_date !== hoy()) { yo.streak = Number(yo.streak) + 1; yo.last_activity_date = hoy(); }
      return Promise.resolve({ data: xp, error: null });
    }
    case "completar_reto": {
      yo.xp = Number(yo.xp) + 30;
      return Promise.resolve({ data: 30, error: null });
    }
    case "registrar_respuestas":
      return Promise.resolve({ data: 0, error: null });
    default:
      // Altas (newsletter, lista de espera), borrar cuenta, saltos: en demo no hacen nada.
      return Promise.resolve({ data: null, error: null });
  }
}

// ---------- Cliente ----------

const USUARIO = {
  id: YO, email: "lucia@demo.local", aud: "authenticated", role: "authenticated",
  user_metadata: { full_name: "Lucía Martín" }, app_metadata: {}, created_at: haceDias(20),
};

// Storage simulado: las fotos de ejemplo están en /public/demo; las que se suben en la demo se ven con una imagen fija.
function storageDemo() {
  const url = (path: string) => (path.startsWith("demo/") ? `/${path}` : "/demo/hucha.webp");
  const from = () => ({
    upload: async (path: string) => ({ data: { path }, error: null }),
    remove: async () => ({ data: [], error: null }),
    list: async () => ({ data: [], error: null }),
    createSignedUrl: async (path: string) => ({ data: { signedUrl: url(path) }, error: null }),
    createSignedUrls: async (paths: string[]) => ({ data: paths.map((p) => ({ path: p, signedUrl: url(p), error: null })), error: null }),
  });
  return { from };
}

export function crearClienteDemo() {
  const sesion = { user: USUARIO, access_token: "demo", refresh_token: "demo", expires_in: 3600, token_type: "bearer" };
  return {
    from: (tabla: string) => new Consulta(tabla),
    rpc,
    storage: storageDemo(),
    auth: {
      getUser: async () => ({ data: { user: USUARIO }, error: null }),
      getSession: async () => ({ data: { session: sesion }, error: null }),
      signOut: async () => ({ error: null }),
      signInWithPassword: async () => ({ data: { user: USUARIO, session: sesion }, error: null }),
      signUp: async () => ({ data: { user: USUARIO, session: sesion }, error: null }),
      updateUser: async () => ({ data: { user: USUARIO }, error: null }),
      resetPasswordForEmail: async () => ({ data: {}, error: null }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    },
  };
}
