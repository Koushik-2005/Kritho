"use client";

import { motion } from "framer-motion";

interface StreakCardProps {
  streakDays: number;
}

const STREAK_TIERS = [
  { min: 0,  label: "Just Started", color: "from-slate-400 to-slate-500", flameColor: "text-slate-300" },
  { min: 3,  label: "Warming Up",   color: "from-amber-400 to-orange-500", flameColor: "text-amber-300" },
  { min: 7,  label: "On Fire!",     color: "from-orange-500 to-rose-500",  flameColor: "text-orange-300" },
  { min: 14, label: "Unstoppable",  color: "from-rose-500 to-purple-600",  flameColor: "text-rose-300"   },
  { min: 30, label: "Legendary 👑", color: "from-purple-600 to-indigo-500", flameColor: "text-purple-300" },
];

function getTier(days: number) {
  return [...STREAK_TIERS].reverse().find((t) => days >= t.min) ?? STREAK_TIERS[0];
}

export function StreakCard({ streakDays }: StreakCardProps) {
  const tier = getTier(streakDays);
  const flameSize = Math.min(1 + streakDays * 0.04, 1.5);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className={`relative overflow-hidden rounded-2xl border border-white/20 bg-gradient-to-br ${tier.color} p-5 shadow-xl`}
    >
      {/* Glow */}
      <div className="pointer-events-none absolute -top-6 -right-6 h-28 w-28 rounded-full bg-white/20 blur-2xl" />

      <div className="relative flex items-center gap-4">
        {/* Flame */}
        <motion.div
          animate={{ scale: [1, flameSize * 1.05, 1], rotate: [-3, 3, -3] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
          style={{ fontSize: `${2 + streakDays * 0.06}rem` }}
          className="select-none flex-shrink-0"
        >
          🔥
        </motion.div>

        {/* Info */}
        <div>
          <motion.p
            key={streakDays}
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-4xl font-black text-white leading-none"
          >
            {streakDays}
          </motion.p>
          <p className="text-sm font-semibold text-white/80">day streak</p>
          <p className={`mt-0.5 text-[11px] font-bold uppercase tracking-widest ${tier.flameColor}`}>
            {tier.label}
          </p>
        </div>

        {/* Streak dots */}
        <div className="ml-auto flex flex-col items-end gap-1">
          {[...Array(Math.min(streakDays, 7))].map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.05, type: "spring", stiffness: 300 }}
              className="h-1.5 w-1.5 rounded-full bg-white/60"
            />
          ))}
        </div>
      </div>

      {streakDays === 0 && (
        <p className="relative mt-3 text-[11px] text-white/60 font-medium">
          Complete a quest today to start your streak!
        </p>
      )}
    </motion.div>
  );
}
