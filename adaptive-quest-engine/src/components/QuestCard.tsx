"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import type { QuestNode } from "@/lib/dashboard";

interface QuestCardProps {
  node: QuestNode;
  topicName: string;
  index: number;
}

const DIFFICULTY_LABEL: Record<number, { label: string; bg: string; dot: string }> = {
  1: { label: "Easy",   bg: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30", dot: "bg-emerald-400" },
  2: { label: "Medium", bg: "bg-amber-500/20 text-amber-300 border-amber-500/30",       dot: "bg-amber-400"   },
  3: { label: "Hard",   bg: "bg-rose-500/20 text-rose-300 border-rose-500/30",          dot: "bg-rose-400"    },
};

export function QuestCard({ node, topicName, index }: QuestCardProps) {
  const isCompleted = node.status === "completed";
  const isActive    = node.status === "active";
  const isLocked    = node.status === "locked";
  const diff        = DIFFICULTY_LABEL[node.level] ?? DIFFICULTY_LABEL[1];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4, ease: "easeOut" }}
      whileHover={!isLocked ? { y: -4, scale: 1.02 } : {}}
      className={`relative overflow-hidden rounded-2xl border p-4 transition-all duration-300 ${
        isCompleted
          ? "border-emerald-200 dark:border-emerald-900 bg-gradient-to-br from-emerald-50 via-emerald-50/50 to-teal-50/50 dark:from-emerald-950/40 dark:via-emerald-900/20 dark:to-teal-950/40 shadow-sm"
          : isActive
          ? "border-[var(--accent-base)] bg-[var(--panel-bg)] shadow-md shadow-[var(--accent-base)]/20 ring-1 ring-[var(--accent-base)]/30"
          : "border-[var(--panel-border)] bg-[var(--panel-bg)] opacity-70"
      }`}
    >
      {isActive && (
        <motion.div
          animate={{ opacity: [0.1, 0.4, 0.1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="pointer-events-none absolute inset-0 rounded-2xl bg-[var(--accent-base)]"
        />
      )}

      <div className="relative flex items-center gap-3">
        <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl font-black text-lg ${
          isCompleted
            ? "bg-gradient-to-br from-emerald-400 to-teal-500 shadow-lg shadow-emerald-500/20 text-white"
            : isActive
            ? "bg-gradient-to-br from-[var(--accent-base)] to-teal-500 shadow-lg shadow-[var(--accent-base)]/30 text-white"
            : "bg-slate-200 dark:bg-slate-800 text-[var(--ink-secondary)]"
        }`}>
          {isCompleted ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <motion.path initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6 }} d="M20 6L9 17l-5-5" />
            </svg>
          ) : isLocked ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          ) : (
            <span>{node.level}</span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className={`text-sm font-bold truncate ${isLocked ? "text-[var(--ink-secondary)] opacity-70" : "text-[var(--ink-primary)]"}`}>
            {node.title}
          </p>
          <p className={`text-[11px] font-medium ${isLocked ? "text-[var(--ink-secondary)] opacity-50" : "text-[var(--ink-secondary)]"}`}>
            {topicName}
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${diff.bg}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${diff.dot}`} />
              {diff.label}
            </span>
            <span className="text-[11px] font-bold text-amber-600">+{node.xp_reward} XP</span>
          </div>
        </div>

        {!isLocked && (
          <Link href={`/quest/${node.id}`}>
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                isCompleted
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "bg-[var(--accent-base)] text-white shadow-lg shadow-[var(--accent-base)]/40"
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </motion.div>
          </Link>
        )}
      </div>
    </motion.div>
  );
}