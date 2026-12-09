"use client";
import { motion } from "framer-motion";
import { Flame, Shield } from "lucide-react";

interface StreakBadgeProps {
  streak: number;
  size?: "sm" | "md" | "lg";
  /** Protector de racha disponible (1 gratis por semana). */
  protector?: boolean;
}

export default function StreakBadge({ streak, size = "md", protector }: StreakBadgeProps) {
  const sizes = {
    sm: { container: "px-2 py-1 gap-1", icon: "w-3.5 h-3.5", text: "text-sm font-bold" },
    md: { container: "px-3 py-1.5 gap-1.5", icon: "w-4 h-4", text: "text-base font-bold" },
    lg: { container: "px-4 py-2 gap-2", icon: "w-6 h-6", text: "text-2xl font-extrabold" },
  };

  const s = sizes[size];
  const isActive = streak > 0;

  return (
    <motion.div
      className={`inline-flex items-center ${s.container} rounded-full ${
        isActive ? "bg-accent/15 text-accent" : "bg-gray-100 text-gray-400"
      }`}
      animate={isActive ? { scale: [1, 1.06, 1] } : {}}
      transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 4, ease: "easeInOut" }}
    >
      <Flame className={`${s.icon} ${isActive ? "fill-accent" : ""}`} />
      <span className={s.text}>{streak}</span>
      {protector && (
        <span title="Protector de racha listo: si un día no puedes, tu racha sigue" aria-label="Protector de racha disponible">
          <Shield className={`${s.icon} text-sky-500`} />
        </span>
      )}
    </motion.div>
  );
}
