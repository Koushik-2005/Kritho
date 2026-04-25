"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";

interface XPProgressProps {
  xp: number;
  level: number;
}

const XP_PER_LEVEL = 100;

function AnimatedNumber({ value }: { value: number }) {
  const motionVal = useMotionValue(0);
  const spring = useSpring(motionVal, { damping: 30, stiffness: 200 });
  const display = useTransform(spring, (v) => Math.round(v).toString());

  useEffect(() => {
    motionVal.set(value);
  }, [value, motionVal]);

  return <motion.span>{display}</motion.span>;
}

export function XPProgress({ xp, level }: XPProgressProps) {
  const xpInLevel = xp % XP_PER_LEVEL;
  const pct = (xpInLevel / XP_PER_LEVEL) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-md"
    >
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -top-12 -right-12 h-40 w-40 rounded-full bg-indigo-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-cyan-400/10 blur-3xl" />

      <div className="relative flex items-center justify-between gap-4">
        {/* Level badge */}
        <motion.div
          key={level}
          initial={{ scale: 0.6, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 20 }}
          className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg shadow-amber-500/20"
        >
          <div className="text-center">
            <p className="text-[10px] font-bold uppercase tracking-widest text-amber-900">LVL</p>
            <p className="text-2xl font-black text-white leading-none">{level}</p>
          </div>
        </motion.div>

        {/* XP bar section */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-slate-700">Experience Points</span>
            <div className="flex items-center gap-1 rounded-full bg-slate-50 px-3 py-1 border border-slate-100">
              <span className="text-xs">⭐</span>
              <span className="text-sm font-bold text-slate-800">
                <AnimatedNumber value={xp} /> XP
              </span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="relative h-4 overflow-hidden rounded-full bg-slate-100 shadow-inner">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 1.2, ease: [0.34, 1.56, 0.64, 1] }}
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-500 shadow-[0_0_12px_rgba(99,102,241,0.5)]"
            />
            {/* Shimmer */}
            <motion.div
              animate={{ x: ["−100%", "200%"] }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear", repeatDelay: 1 }}
              className="absolute inset-y-0 w-1/3 rounded-full bg-gradient-to-r from-transparent via-white/40 to-transparent"
            />
          </div>

          <div className="mt-1.5 flex justify-between">
            <span className="text-[11px] font-medium text-slate-500">{xpInLevel} / {XP_PER_LEVEL} to next level</span>
            <span className="text-[11px] font-bold text-indigo-600">{Math.round(pct)}%</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
