"use client";
import { motion } from "framer-motion";
import { Zap } from "lucide-react";

interface XPBarProps {
  xp: number;
}

function getLevel(xp: number) {
  const level = Math.floor(xp / 100) + 1;
  const progress = xp % 100;
  const xpToNext = 100 - progress;
  return { level, progress, xpToNext };
}

export default function XPBar({ xp }: XPBarProps) {
  const { level, progress, xpToNext } = getLevel(xp);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[#1A1A2E] flex items-center justify-center border border-white/10">
            <span className="text-white text-xs font-bold">{level}</span>
          </div>
          <div>
            <span className="text-sm font-bold" style={{ color: "var(--text-main)" }}>
              Nivel {level}
            </span>
            <span className="text-xs ml-1.5" style={{ color: "var(--text-faint)" }}>
              — {xpToNext} XP para subir
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 text-[#FF6D00] font-bold text-sm">
          <Zap className="w-4 h-4 fill-[#FF6D00]" />
          {xp} XP
        </div>
      </div>
      <div className="w-full rounded-full h-3 overflow-hidden" style={{ backgroundColor: "var(--subtle-bg)" }}>
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-[#00C853] to-[#69f0ae]"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 1.2, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.3 }}
        />
      </div>
    </div>
  );
}
