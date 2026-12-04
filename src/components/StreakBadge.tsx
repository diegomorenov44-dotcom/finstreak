"use client";
import { motion } from "framer-motion";
import { Flame } from "lucide-react";

interface StreakBadgeProps {
  streak: number;
  size?: "sm" | "md" | "lg";
}

export default function StreakBadge({ streak, size = "md" }: StreakBadgeProps) {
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
        isActive ? "bg-[#FF6D00]/15 text-[#FF6D00]" : "bg-gray-100 text-gray-400"
      }`}
      animate={isActive ? { scale: [1, 1.06, 1] } : {}}
      transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 4, ease: "easeInOut" }}
    >
      <Flame className={`${s.icon} ${isActive ? "fill-[#FF6D00]" : ""}`} />
      <span className={s.text}>{streak}</span>
    </motion.div>
  );
}
