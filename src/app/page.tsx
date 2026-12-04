"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { TrendingUp, Users, Zap, Award } from "lucide-react";
import FinanceBackground from "@/components/FinanceBackground";

function fadeUp(delay = 0) {
  return {
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay, ease: [0.25, 0.46, 0.45, 0.94] as const },
  } as const;
}

export default function Home() {
  return (
    <div className="min-h-screen bg-[#080c14] text-white overflow-hidden">
      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-4 max-w-5xl mx-auto">
        <motion.div className="flex items-center gap-2"
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
          <div className="w-8 h-8 bg-[#00C853] rounded-lg flex items-center justify-center shadow-lg shadow-[#00C853]/40">
            <Zap className="w-5 h-5 text-white fill-white" />
          </div>
          <span className="font-display font-bold text-xl">FinStreak</span>
        </motion.div>
        <motion.div className="flex items-center gap-3"
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
          <Link href="/login" className="text-sm text-gray-300 hover:text-white transition-colors">
            Iniciar sesión
          </Link>
          <Link href="/register"
            className="text-sm bg-[#00C853] hover:bg-[#00a844] text-white font-semibold px-4 py-2 rounded-full transition-all hover:shadow-lg hover:shadow-[#00C853]/30">
            Empezar gratis
          </Link>
        </motion.div>
      </header>

      {/* Hero */}
      <main className="relative min-h-[90vh] flex flex-col items-center justify-center max-w-5xl mx-auto px-6 text-center">
        {/* Fondo animado */}
        <FinanceBackground />

        {/* Overlay gradiente para legibilidad */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#080c14]/40 via-transparent to-[#080c14]/80 pointer-events-none" />

        {/* Contenido */}
        <div className="relative z-10 pt-16 pb-20">
          <motion.div
            className="inline-flex items-center gap-2 bg-[#FF6D00]/15 text-[#FF6D00] text-sm font-semibold px-4 py-2 rounded-full mb-8 border border-[#FF6D00]/20"
            {...fadeUp(0)}>
            <Zap className="w-4 h-4 fill-[#FF6D00]" />
            Reto financiero diario
          </motion.div>

          <motion.h1
            className="font-display font-extrabold text-5xl md:text-7xl leading-tight mb-6"
            {...fadeUp(0.1)}>
            Aprende finanzas.
            <br />
            <span className="text-[#00C853] drop-shadow-[0_0_40px_rgba(0,200,83,0.5)]">
              Reta a tus amigos.
            </span>
            <br />
            Crece cada día.
          </motion.h1>

          <motion.p
            className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-10"
            {...fadeUp(0.2)}>
            FinStreak combina la gamificación de Duolingo con la competencia social de Strava
            para que aprender sobre dinero sea divertido y adictivo.
          </motion.p>

          <motion.div className="flex flex-col sm:flex-row gap-4 justify-center" {...fadeUp(0.3)}>
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              <Link href="/register"
                className="inline-block bg-[#00C853] hover:bg-[#00a844] text-white font-bold text-lg px-8 py-4 rounded-2xl shadow-2xl shadow-[#00C853]/30 transition-colors">
                Empieza tu racha hoy — gratis
              </Link>
            </motion.div>
            <Link href="/login"
              className="inline-block border border-white/20 hover:border-white/40 text-gray-300 hover:text-white font-semibold text-lg px-8 py-4 rounded-2xl transition-colors backdrop-blur-sm">
              Ya tengo cuenta
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div className="grid grid-cols-3 gap-6 max-w-lg mx-auto mt-20" {...fadeUp(0.4)}>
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
          </motion.div>
        </div>
      </main>

      {/* Features */}
      <section className="relative bg-white/3 backdrop-blur-sm py-20 border-t border-white/8">
        <div className="max-w-5xl mx-auto px-6">
          <motion.h2 className="font-display font-bold text-3xl text-center mb-12"
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.5 }}>
            ¿Por qué FinStreak?
          </motion.h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <Zap className="w-6 h-6 text-[#FF6D00]" />, title: "Retos diarios", desc: "Un nuevo reto financiero cada día, de básico a avanzado." },
              { icon: <TrendingUp className="w-6 h-6 text-[#00C853]" />, title: "Tu racha", desc: "Mantén tu racha activa y sube de nivel cada semana." },
              { icon: <Users className="w-6 h-6 text-[#00C853]" />, title: "Compite con amigos", desc: "Rankings semanales con tus amigos y compañeros." },
              { icon: <Award className="w-6 h-6 text-[#FF6D00]" />, title: "Gana XP", desc: "Acumula puntos y desbloquea logros y contenido premium." },
            ].map((f, i) => (
              <motion.div key={f.title}
                className="bg-white/5 rounded-2xl p-6 border border-white/10 hover:border-white/20 transition-colors"
                initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.1 }}
                whileHover={{ y: -5, transition: { duration: 0.2 } }}>
                <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-4">{f.icon}</div>
                <h3 className="font-display font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <footer className="relative text-center py-8 text-gray-500 text-sm border-t border-white/5">
        © 2025 FinStreak · Aprende. Reta. Crece.
      </footer>
    </div>
  );
}
