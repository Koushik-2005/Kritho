import { Leaderboard } from "@/components/Leaderboard";

export const dynamic = "force-dynamic";

export default function LeaderboardPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-black text-[var(--ink-primary)] capitalize">
          Hall of Fame 🏆
        </h1>
        <p className="text-sm font-medium text-[var(--ink-secondary)]">
          Compare your XP, Stats, and Streaks against other students.
        </p>
      </div>

      <div className="bg-[var(--panel-bg)] border border-[var(--panel-border)] rounded-2xl shadow-sm p-2 sm:p-8">
        <Leaderboard isFullPage />
      </div>
    </div>
  );
}
