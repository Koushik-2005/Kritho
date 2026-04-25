"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import confetti from "canvas-confetti";

interface CompletionModalProps {
  isOpen: boolean;
  xpGained: number;
  questTitle: string;
  nextLevelUnlocked?: boolean;
  onClose: () => void;
}

export function CompletionModal({ isOpen, xpGained, questTitle, nextLevelUnlocked = false, onClose }: CompletionModalProps) {
  const [displayXp, setDisplayXp] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!isOpen) { setDisplayXp(0); return; }

    // Fire confetti
    const fire = (particleRatio: number, opts: confetti.Options) => {
      confetti({ ...opts, particleCount: Math.floor(200 * particleRatio) });
    };

    setTimeout(() => {
      fire(0.25, { spread: 26, startVelocity: 55, origin: { y: 0.6 } });
      fire(0.2,  { spread: 60, origin: { y: 0.6 } });
      fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8, origin: { y: 0.6 } });
      fire(0.1,  { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2, origin: { y: 0.6 } });
      fire(0.1,  { spread: 120, startVelocity: 45, origin: { y: 0.6 } });
    }, 300);

    // XP count-up
    let count = 0;
    intervalRef.current = setInterval(() => {
      count += Math.ceil(xpGained / 40);
      if (count >= xpGained) { count = xpGained; clearInterval(intervalRef.current!); }
      setDisplayXp(count);
    }, 30);

    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isOpen, xpGained]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />

          {/* Card */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-white/60 bg-white p-8 shadow-2xl shadow-indigo-200/50 text-center"
          >
            {/* Glow orbs */}
            <div className="pointer-events-none absolute -top-10 -right-10 h-48 w-48 rounded-full bg-indigo-200/40 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-cyan-200/40 blur-3xl" />

            {/* Trophy */}
            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 15, delay: 0.1 }}
              className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-xl shadow-amber-500/30 text-5xl border border-white/50"
            >
              🏆
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-2xl font-black text-slate-900"
            >
              Quest Complete!
            </motion.h2>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-1 text-sm text-slate-500 font-medium"
            >
              {questTitle}
            </motion.p>

            {/* XP counter */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.35 }}
              className="relative mx-auto mt-6 flex h-24 w-24 items-center justify-center rounded-full border-4 border-amber-400/40 bg-amber-50"
            >
              <div className="absolute inset-0 rounded-full bg-amber-400/20 animate-ping" />
              <div className="text-center relative z-10">
                <p className="text-[10px] font-bold uppercase tracking-widest text-amber-600">Earned</p>
                <p className="text-3xl font-black text-amber-500">+{displayXp}</p>
                <p className="text-[10px] font-bold text-amber-600">XP</p>
              </div>
            </motion.div>

            {/* Level up banner */}
            {nextLevelUnlocked && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6, type: "spring" }}
                className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-500 px-4 py-2 shadow-md"
              >
                <span className="text-sm">🔓</span>
                <span className="text-sm font-bold text-white">Next level unlocked!</span>
              </motion.div>
            )}

            {/* Continue button */}
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={onClose}
              className="mt-6 w-full rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 transition-shadow"
            >
              Continue Journey ✨
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
