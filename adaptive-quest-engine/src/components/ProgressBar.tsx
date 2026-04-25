type ProgressBarProps = {
  xp: number;
  level: number;
};

export function ProgressBar({ xp, level }: ProgressBarProps) {
  const currentLevelBaseXp = Math.max(0, (level - 1) * 100);
  const nextLevelXp = level * 100;
  const progressInLevel = Math.max(0, xp - currentLevelBaseXp);
  const levelSpan = Math.max(1, nextLevelXp - currentLevelBaseXp);
  const progressPercent = Math.min(100, (progressInLevel / levelSpan) * 100);

  return (
    <div className="panel card-glow p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Level {level}</h2>
        <span className="text-sm text-slate-600">{xp} XP</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-600 transition-all duration-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-slate-500">{Math.round(progressPercent)}% to next level</p>
    </div>
  );
}