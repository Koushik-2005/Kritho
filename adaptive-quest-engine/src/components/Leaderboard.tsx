"use client";

import { useEffect, useState } from "react";

interface LeaderboardEntry {
  rank: number;
  studentId: number;
  username: string;
  xp: number;
  level: number;
  streakDays: number;
  isMe: boolean;
}

const MEDAL: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

export function Leaderboard({ isFullPage = false }: { isFullPage?: boolean }) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/leaderboard")
      .then((r) => r.json())
      .then((data) => {
        if (data.error) { setError(data.error); return; }
        setEntries(data.entries ?? []);
      })
      .catch(() => setError("Failed to load leaderboard"))
      .finally(() => setLoading(false));
  }, []);

  const Container = isFullPage ? "div" : "section";
  const containerClasses = isFullPage 
    ? "" 
    : "rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-5 shadow-sm";

  return (
    <Container className={containerClasses}>
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">🏆</span>
        <h3 className="text-sm font-black text-[var(--ink-primary)] uppercase tracking-wider">School Leaderboard</h3>
      </div>

      {loading && (
        <div className="flex justify-center py-6">
          <div className="w-6 h-6 rounded-full border-2 border-indigo-200 border-t-indigo-600 animate-spin" />
        </div>
      )}

      {error && (
        <p className="text-sm text-rose-600 dark:text-rose-400 font-semibold">{error}</p>
      )}

      {!loading && !error && entries.length === 0 && (
        <p className="text-sm text-[var(--ink-secondary)] py-2 font-medium">No students found in your school yet.</p>
      )}

      {!loading && entries.length > 0 && (
        <ul className="space-y-3">
          {entries.map((entry) => (
            <li
              key={entry.studentId}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 border transition-all ${
                entry.isMe
                  ? "border-[var(--accent-base)] bg-[var(--accent-glow)] ring-2 ring-[var(--accent-base)]/20"
                  : "border-slate-100 dark:border-slate-700/50 bg-slate-50 dark:bg-slate-800/40"
              }`}
            >
              {/* Rank */}
              <span className="w-8 text-center text-sm font-bold text-[var(--ink-secondary)] flex-shrink-0">
                {MEDAL[entry.rank] ?? `#${entry.rank}`}
              </span>

              {/* Avatar initial */}
              <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                entry.isMe ? "bg-[var(--accent-base)] text-white shadow-sm shadow-emerald-500/20" : "bg-slate-200 dark:bg-slate-700 text-[var(--ink-secondary)]"
              }`}>
                {entry.username[0]?.toUpperCase()}
              </div>

              {/* Name */}
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-black truncate ${entry.isMe ? "text-[var(--accent-base)]" : "text-[var(--ink-primary)]"}`}>
                  {entry.username} {entry.isMe && <span className="text-[10px] font-bold opacity-70 ml-1">(you)</span>}
                </p>
                <p className="text-[11px] font-medium text-[var(--ink-secondary)]">🔥 {entry.streakDays} day streak</p>
              </div>

              {/* XP + level */}
              <div className="text-right flex-shrink-0">
                <p className={`text-sm font-black ${entry.isMe ? "text-[var(--accent-base)]" : "text-amber-600 dark:text-amber-400"}`}>
                  ⭐ {entry.xp} XP
                </p>
                <p className="text-[11px] font-bold text-[var(--ink-secondary)]">Lv {entry.level}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Container>
  );
}
