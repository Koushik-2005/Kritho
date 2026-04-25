"use client";

import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import type { SubjectCurriculum } from "@/lib/dashboard";

const SUBJECT_THEMES: Record<string, { gradient: string; accent: string; icon: string }> = {
  Mathematics:    { gradient: "from-indigo-600 to-purple-700",  accent: "indigo",  icon: "📐" },
  Physics:        { gradient: "from-cyan-600 to-blue-700",      accent: "cyan",    icon: "⚡" },
  "Social Studies": { gradient: "from-emerald-600 to-teal-700", accent: "emerald", icon: "🌍" },
};

const DEFAULT_THEME = { gradient: "from-slate-600 to-slate-700", accent: "slate", icon: "📚" };

function LevelNode({ id, level, status, xpReward, topic }: {
  id: number; level: number; status: "locked" | "active" | "completed";
  xpReward: number; topic: string;
}) {
  const isCompleted = status === "completed";
  const isActive    = status === "active";
  const isLocked    = status === "locked";

  const node = (
    <motion.div
      initial={{ scale: 0, opacity: 0, rotate: -180, y: 30 }}
      animate={{ scale: 1, opacity: 1, rotate: 0, y: 0 }}
      transition={{ type: "spring", stiffness: 500, damping: 15, delay: level * 0.15 + 0.2 }}
      whileHover={!isLocked ? { scale: 1.25, rotate: 5, y: -5 } : {}}
      whileTap={!isLocked ? { scale: 0.85, rotate: -15 } : {}}
      className="relative flex flex-col items-center group cursor-pointer"
    >
      {/* Glow ring for active */}
      {isActive && (
        <motion.div
          animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0, 0.6] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="absolute inset-0 rounded-full bg-cyan-400/40"
        />
      )}

      <div className={`relative z-10 flex h-14 w-14 items-center justify-center rounded-full border-[3px] font-black text-lg transition-all duration-300 ${
        isCompleted
          ? "border-emerald-400 bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-lg shadow-emerald-500/30"
          : isActive
          ? "border-cyan-400 bg-gradient-to-br from-cyan-400 to-indigo-500 text-white shadow-[0_0_20px_rgba(6,182,212,0.4)] ring-4 ring-cyan-100"
          : "border-slate-300 bg-slate-100 text-slate-400"
      }`}>
        {isCompleted ? (
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        ) : isLocked ? (
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        ) : (
          <span>{level}</span>
        )}
      </div>

      {/* XP tooltip */}
      <div className="absolute top-16 opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none z-20 whitespace-nowrap bg-white text-indigo-700 text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-lg border border-slate-200">
        +{xpReward} XP
      </div>

      <p className="mt-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
        {isCompleted ? "Done" : isActive ? "Play" : `Lv${level}`}
      </p>
    </motion.div>
  );

  if (isLocked) return node;
  return <Link href={`/quest/${id}`}>{node}</Link>;
}

export function QuestSagaMap({ curriculum }: { curriculum: SubjectCurriculum[] }) {
  const [expanded, setExpanded] = useState<string | null>(curriculum[0]?.subject ?? null);

  return (
    <div className="flex flex-col gap-4 w-full">
      {curriculum.map((subject, subjectIdx) => {
        const theme = SUBJECT_THEMES[subject.subject] ?? DEFAULT_THEME;
        const isOpen = expanded === subject.subject;
        const totalTopics = subject.topics.length;
        const masteredTopics = subject.topics.filter(t =>
          t.levels.length > 0 && t.levels.every(l => l.status === "completed")
        ).length;
        const subjectPct = totalTopics > 0 ? Math.round((masteredTopics / totalTopics) * 100) : 0;

        return (
          <motion.section
            key={subject.subject}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: subjectIdx * 0.1, duration: 0.5 }}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white/90 backdrop-blur-md shadow-sm"
          >
            {/* Subject header */}
            <motion.button
              onClick={() => setExpanded(isOpen ? null : subject.subject)}
              whileHover={{ backgroundColor: "rgba(255,255,255,0.04)" }}
              whileTap={{ scale: 0.99 }}
              className="w-full"
            >
              <div className={`bg-gradient-to-r ${theme.gradient} p-5 flex items-center justify-between`}>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{theme.icon}</span>
                  <div className="text-left">
                    <h2 className="text-lg font-black text-white">{subject.subject}</h2>
                    <p className="text-xs font-medium text-white/70">
                      {masteredTopics}/{totalTopics} topics mastered
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="hidden sm:flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 backdrop-blur-sm">
                    <span className="text-amber-300 text-sm">⭐</span>
                    <span className="text-sm font-bold text-white">{subject.totalSubjectXp} XP</span>
                  </div>
                  <motion.div
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </motion.div>
                </div>
              </div>

              {/* Subject progress bar */}
              <div className="h-1.5 w-full bg-slate-800">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${subjectPct}%` }}
                  transition={{ duration: 1, ease: "easeOut", delay: subjectIdx * 0.15 }}
                  className={`h-full bg-gradient-to-r ${theme.gradient} opacity-70`}
                />
              </div>
            </motion.button>

            {/* Topics accordion */}
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0, rotateX: 90, transformPerspective: 800 }}
                  animate={{ height: "auto", opacity: 1, rotateX: 0, transformPerspective: 800 }}
                  exit={{ height: 0, opacity: 0, rotateX: -90 }}
                  transition={{ duration: 0.5, ease: "backOut", transformPerspective: { duration: 0 } }}
                  className="overflow-hidden origin-top"
                >
                  <div className="flex flex-col divide-y divide-slate-100">
                    {subject.topics.map((topicNode, topicIdx) => {
                      const allDone = topicNode.levels.length > 0 && topicNode.levels.every(l => l.status === "completed");
                      const hasLevels = topicNode.levels.length > 0;

                      return (
                        <motion.div
                          key={topicNode.topic}
                          initial={{ opacity: 0, x: -60, scale: 0.8 }}
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          transition={{ type: "spring", bounce: 0.4, delay: topicIdx * 0.1 + 0.1, duration: 0.6 }}
                          className="px-5 py-4"
                        >
                          {/* Topic header */}
                          <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-bold text-slate-800">{topicNode.topic}</h3>
                              {allDone && (
                                <motion.span
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  transition={{ type: "spring", stiffness: 400 }}
                                  className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-emerald-400"
                                >
                                  Mastered ✓
                                </motion.span>
                              )}
                            </div>
                            {hasLevels && (
                              <Link
                                href={`/test/${encodeURIComponent(topicNode.topic)}`}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <motion.div
                                  whileHover={{ scale: 1.06 }}
                                  whileTap={{ scale: 0.94 }}
                                  className="flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-200 px-3 py-1 text-[11px] font-bold text-indigo-600 hover:bg-indigo-100 transition-colors"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
                                  </svg>
                                  Test Mode
                                </motion.div>
                              </Link>
                            )}
                          </div>

                          {/* Level nodes + connecting line */}
                          <div className="relative flex items-center justify-around">
                            {/* Connector */}
                            <div className="absolute top-7 left-[12%] right-[12%] h-1 rounded-full bg-slate-200" />
                            <motion.div
                              className="absolute top-7 left-[12%] h-1.5 rounded-full bg-gradient-to-r from-emerald-500 via-cyan-400 to-[var(--accent-base)] shadow-[0_0_12px_rgba(6,182,212,0.8)]"
                              style={{
                                right: topicNode.levels.length > 0
                                  ? `${88 - (topicNode.completedLevelsCount / topicNode.levels.length) * 76}%`
                                  : "88%"
                              }}
                              initial={{ width: 0 }}
                              animate={{ width: "auto" }}
                              transition={{ duration: 1.2, ease: "circOut", delay: topicIdx * 0.15 + 0.3 }}
                            />

                            {topicNode.levels.map((levelNode) => (
                              <LevelNode
                                key={levelNode.id}
                                id={levelNode.id}
                                level={levelNode.level}
                                status={levelNode.status}
                                xpReward={levelNode.xp_reward}
                                topic={topicNode.topic}
                              />
                            ))}

                            {topicNode.levels.length === 0 && (
                              <div className="py-4 text-center text-xs text-slate-500">Loading levels...</div>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        );
      })}
    </div>
  );
}
