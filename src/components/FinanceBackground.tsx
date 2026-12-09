"use client";
import { useState } from "react";
import { motion } from "framer-motion";

export default function FinanceBackground() {
  const [videoError, setVideoError] = useState(false);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Video opcional — pon /public/hero-video.mp4 para activarlo */}
      {!videoError && (
        <video
          className="absolute inset-0 w-full h-full object-cover opacity-25"
          autoPlay muted loop playsInline
          onError={() => setVideoError(true)}
        >
          <source src="/hero-video.mp4" type="video/mp4" />
        </video>
      )}

      {/* SVG con animaciones de gráfica financiera */}
      <svg
        className="absolute inset-0 w-full h-full opacity-40"
        viewBox="0 0 1440 700"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c9a84c" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#c9a84c" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="chartFill2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c9a84c" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#c9a84c" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Líneas de cuadrícula horizontales */}
        {[140, 280, 420, 560].map((y) => (
          <line key={y} x1="0" y1={y} x2="1440" y2={y}
            stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
        ))}
        {/* Líneas verticales */}
        {[240, 480, 720, 960, 1200].map((x) => (
          <line key={x} x1={x} y1="0" x2={x} y2="700"
            stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
        ))}

        {/* Gráfica secundaria (fondo, sin animación) */}
        <path
          d="M0,520 C120,500 240,470 360,440 S480,400 600,370 S720,340 840,310 S960,275 1080,250 S1200,220 1320,195 L1440,175 L1440,700 L0,700 Z"
          fill="url(#chartFill2)"
        />
        <path
          d="M0,520 C120,500 240,470 360,440 S480,400 600,370 S720,340 840,310 S960,275 1080,250 S1200,220 1320,195 L1440,175"
          fill="none"
          stroke="rgba(201,168,76,0.2)"
          strokeWidth="2"
        />

        {/* Gráfica principal animada con framer-motion */}
        <motion.path
          d="M0,560 C80,540 160,510 240,490 S320,465 400,445 S480,415 560,395 S640,365 720,345 S800,315 880,295 S960,265 1040,245 S1120,215 1200,190 S1280,165 1360,148 L1440,135"
          fill="none"
          stroke="rgba(201,168,76,0.85)"
          strokeWidth="3"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 3.5, ease: "easeOut", delay: 0.3 }}
        />

        {/* Área bajo la curva principal */}
        <motion.path
          d="M0,560 C80,540 160,510 240,490 S320,465 400,445 S480,415 560,395 S640,365 720,345 S800,315 880,295 S960,265 1040,245 S1120,215 1200,190 S1280,165 1360,148 L1440,135 L1440,700 L0,700 Z"
          fill="url(#chartFill)"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2, delay: 1.5 }}
        />

        {/* Velas (candlesticks) que aparecen de una en una */}
        {[
          { x: 240, h: 430, l: 475, o: 467, c: 437 },
          { x: 400, h: 410, l: 455, o: 447, c: 418 },
          { x: 560, h: 368, l: 415, o: 408, c: 375 },
          { x: 720, h: 320, l: 365, o: 357, c: 327 },
          { x: 880, h: 270, l: 315, o: 307, c: 278 },
          { x: 1040, h: 225, l: 268, o: 260, c: 232 },
          { x: 1200, h: 178, l: 218, o: 210, c: 185 },
        ].map(({ x, h, l, o, c }, i) => (
          <motion.g key={x}
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            transition={{ duration: 0.4, delay: 0.8 + i * 0.3 }}>
            <line x1={x} y1={h} x2={x} y2={l}
              stroke="rgba(201,168,76,0.7)" strokeWidth="1.5" />
            <rect x={x - 8} y={Math.min(o, c)} width="16"
              height={Math.max(Math.abs(o - c), 3)}
              fill="rgba(201,168,76,0.65)" rx="2" />
          </motion.g>
        ))}

        {/* Punto brillante al final de la línea */}
        <motion.circle cx="1440" cy="135" r="6" fill="#c9a84c"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 1.5, 1], opacity: [0, 1, 1] }}
          transition={{ duration: 0.5, delay: 3.8 }}
        />
        <motion.circle cx="1440" cy="135" r="16" fill="rgba(201,168,76,0.2)"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 1], opacity: [0, 1] }}
          transition={{ duration: 0.5, delay: 3.8 }}
        />

        {/* Etiquetas de precio flotantes */}
        {[
          { x: 350, y: 430, label: "+12.4%", delay: 1.5 },
          { x: 700, y: 325, label: "→ $ETF", delay: 2.2 },
          { x: 1050, y: 225, label: "+XP 🎯", delay: 3 },
        ].map(({ x, y, label, delay }) => (
          <motion.text key={x} x={x} y={y}
            fill="rgba(201,168,76,0.7)"
            fontSize="14"
            fontFamily="monospace"
            fontWeight="bold"
            initial={{ opacity: 0, y: y + 10 }}
            animate={{ opacity: [0, 1, 1, 0], y: [y + 10, y, y - 5, y - 20] }}
            transition={{ duration: 4, delay, repeat: Infinity, repeatDelay: 3 }}
          >
            {label}
          </motion.text>
        ))}
      </svg>

      {/* Glows de color */}
      <motion.div
        className="absolute top-[-100px] left-1/4 w-[700px] h-[500px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(201,168,76,0.12) 0%, transparent 70%)" }}
        animate={{ scale: [1, 1.1, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-0 right-1/4 w-[500px] h-[400px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(201,168,76,0.1) 0%, transparent 70%)" }}
        animate={{ scale: [1, 1.15, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
      />
    </div>
  );
}
