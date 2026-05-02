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
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm font-semibold text-gray-700">
          Nivel {level}
        </span>
        <span className="text-xs text-gray-400">{xp} XP · {xpToNext} para el siguiente</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
        <div
          className="h-full bg-[#00C853] rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
