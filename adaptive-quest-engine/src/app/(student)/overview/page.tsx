import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/session";
import { getStudentDashboardData } from "@/lib/dashboard";
import { XPProgress } from "@/components/XPProgress";
import { StreakCard } from "@/components/StreakCard";
import { Leaderboard } from "@/components/Leaderboard";
import { FocusTracker } from "@/components/FocusTracker";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const profile = await getSessionProfile();
  if (!profile) redirect("/login");
  if (profile.role !== "student") redirect("/parent-dashboard");

  const data = await getStudentDashboardData(profile.appUserId);
  const focus = data?.focusSummary || { timeSpentMinutes: 0, inactiveMinutes: 0 };
  const inactivityRate =
    focus.timeSpentMinutes > 0
      ? Math.round((focus.inactiveMinutes / focus.timeSpentMinutes) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <FocusTracker />
      
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-black text-[var(--ink-primary)] capitalize">
          Overview 📊
        </h1>
        <p className="text-sm font-medium text-[var(--ink-secondary)]">
          Welcome back, {profile?.username || "Student"}! Here is your quick summary.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
        <XPProgress xp={data?.progress?.xp || 0} level={data?.progress?.level || 1} />
        <div className="sm:w-64">
          <StreakCard streakDays={data?.progress?.streak_days || 0} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-5 shadow-sm">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-black text-[var(--ink-primary)] uppercase tracking-wider">
            <span className="text-[var(--accent-base)]">🎯</span> Focus Monitor
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700/50 p-3 text-center">
              <p className="text-2xl font-black text-cyan-600 dark:text-cyan-400 leading-none">{focus.timeSpentMinutes}</p>
              <p className="mt-1 text-[10px] text-[var(--ink-secondary)] font-bold uppercase tracking-widest">Mins Active</p>
            </div>
            <div className={`rounded-xl border p-3 text-center ${
              inactivityRate > 40
                ? "bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900"
                : "bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-700/50"
            }`}>
              <p className={`text-2xl font-black leading-none ${inactivityRate > 40 ? "text-rose-600 dark:text-rose-400" : "text-[var(--ink-primary)]"}`}>
                {inactivityRate}%
              </p>
              <p className="mt-1 text-[10px] text-[var(--ink-secondary)] font-bold uppercase tracking-widest">Inactive</p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-5 shadow-sm">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-black text-[var(--ink-primary)] uppercase tracking-wider">
            <span className="text-[var(--accent-base)]">📊</span> Topic Mastery
          </h3>
          <ul className="space-y-3">
            {(data?.curriculum || []).flatMap((sub) =>
              sub.topics.map((t) => {
                const done  = t.completedLevelsCount || 0;
                const total = t.levels?.length || 0;
                const pct   = total > 0 ? Math.round((done / total) * 100) : 0;
                return (
                  <li key={t.topic} className="rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700/50 p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-[var(--ink-primary)] truncate pr-2">{t.topic}</span>
                      <span className="text-[10px] font-bold text-[var(--ink-secondary)]">{pct}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden shadow-inner">
                      <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-400 transition-all duration-700" style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
