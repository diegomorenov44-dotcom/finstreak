import Link from "next/link";
import { TrendingUp, Users, Zap, Award } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#1A1A2E] text-white">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 max-w-5xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#00C853] rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-white fill-white" />
          </div>
          <span className="font-display font-bold text-xl">FinStreak</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="text-sm text-gray-300 hover:text-white transition-colors">
            Iniciar sesión
          </Link>
          <Link
            href="/register"
            className="text-sm bg-[#00C853] hover:bg-[#00a844] text-white font-semibold px-4 py-2 rounded-full transition-colors"
          >
            Empezar gratis
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="max-w-5xl mx-auto px-6 pt-20 pb-32 text-center">
        <div className="inline-flex items-center gap-2 bg-[#FF6D00]/20 text-[#FF6D00] text-sm font-semibold px-4 py-2 rounded-full mb-8">
          <Zap className="w-4 h-4" />
          Reto financiero diario
        </div>

        <h1 className="font-display font-extrabold text-5xl md:text-6xl leading-tight mb-6">
          Aprende finanzas.
          <br />
          <span className="text-[#00C853]">Reta a tus amigos.</span>
          <br />
          Crece cada día.
        </h1>

        <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-10">
          FinStreak combina la gamificación de Duolingo con la competencia social de Strava
          para que aprender sobre dinero sea divertido y adictivo.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/register"
            className="bg-[#00C853] hover:bg-[#00a844] text-white font-bold text-lg px-8 py-4 rounded-2xl transition-all hover:scale-105 shadow-lg shadow-[#00C853]/30"
          >
            Empieza tu racha hoy — gratis
          </Link>
          <Link
            href="/login"
            className="border border-gray-600 hover:border-gray-400 text-gray-300 hover:text-white font-semibold text-lg px-8 py-4 rounded-2xl transition-colors"
          >
            Ya tengo cuenta
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto mt-20">
          {[
            { value: "100+", label: "Retos financieros" },
            { value: "0€", label: "Para empezar" },
            { value: "5 min", label: "Al día" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="font-display font-bold text-3xl text-[#00C853]">{stat.value}</div>
              <div className="text-gray-400 text-sm mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </main>

      {/* Features */}
      <section className="bg-white/5 py-20">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="font-display font-bold text-3xl text-center mb-12">
            ¿Por qué FinStreak?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: <Zap className="w-6 h-6 text-[#FF6D00]" />,
                title: "Retos diarios",
                desc: "Un nuevo reto financiero cada día, de básico a avanzado.",
              },
              {
                icon: <TrendingUp className="w-6 h-6 text-[#00C853]" />,
                title: "Tu racha",
                desc: "Mantén tu racha activa y sube de nivel cada semana.",
              },
              {
                icon: <Users className="w-6 h-6 text-[#00C853]" />,
                title: "Compite con amigos",
                desc: "Rankings semanales con tus amigos y compañeros.",
              },
              {
                icon: <Award className="w-6 h-6 text-[#FF6D00]" />,
                title: "Gana XP",
                desc: "Acumula puntos y desbloquea logros y contenido premium.",
              },
            ].map((f) => (
              <div key={f.title} className="bg-white/5 rounded-2xl p-6">
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-4">
                  {f.icon}
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-8 text-gray-500 text-sm">
        © 2025 FinStreak · Aprende. Reta. Crece.
      </footer>
    </div>
  );
}
