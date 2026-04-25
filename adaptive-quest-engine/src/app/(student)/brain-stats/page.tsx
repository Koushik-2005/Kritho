import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/session";
import { getStudentDashboardData } from "@/lib/dashboard";
import { Brain, TrendingUp, Target, Activity } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function BrainStatsPage() {
  const profile = await getSessionProfile();
  if (!profile) redirect("/login");

  const data = await getStudentDashboardData(profile.appUserId);
  const performance = data?.topicPerformance || [];
  
  const strongTopics = performance.filter(p => p.level === "strong");
  const weakTopics = performance.filter(p => p.level === "weak");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-black text-[var(--ink-primary)] capitalize">
          Brain Stats 🧠
        </h1>
        <p className="text-sm font-medium text-[var(--ink-secondary)]">
          Dive deep into your performance analytics and cognitive growth.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-5 shadow-sm text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 mb-3">
            <Brain size={24} />
          </div>
          <p className="text-3xl font-black text-[var(--ink-primary)] leading-none">{performance.length}</p>
          <p className="mt-1 text-xs font-bold text-[var(--ink-secondary)] uppercase tracking-wider">Topics Analyzed</p>
        </div>

        <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-5 shadow-sm text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 mb-3">
            <TrendingUp size={24} />
          </div>
          <p className="text-3xl font-black text-[var(--ink-primary)] leading-none">{strongTopics.length}</p>
          <p className="mt-1 text-xs font-bold text-[var(--ink-secondary)] uppercase tracking-wider">Strong Areas</p>
        </div>

        <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-5 shadow-sm text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 mb-3">
            <Target size={24} />
          </div>
          <p className="text-3xl font-black text-[var(--ink-primary)] leading-none">{weakTopics.length}</p>
          <p className="mt-1 text-xs font-bold text-[var(--ink-secondary)] uppercase tracking-wider">Growth Opportunities</p>
        </div>

        <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-5 shadow-sm text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 mb-3">
            <Activity size={24} />
          </div>
          <p className="text-3xl font-black text-[var(--ink-primary)] leading-none">
            {performance.length > 0 ? Math.round(performance.reduce((sum, p) => sum + p.avg_score, 0) / performance.length) : 0}%
          </p>
          <p className="mt-1 text-xs font-bold text-[var(--ink-secondary)] uppercase tracking-wider">Global Accuracy</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-black text-[var(--ink-primary)] uppercase tracking-wider">
            Strength Profile
          </h3>
          {strongTopics.length === 0 ? (
            <p className="text-sm font-medium text-[var(--ink-secondary)] py-4">Keep practicing! Your strengths will appear here.</p>
          ) : (
            <ul className="space-y-3">
              {strongTopics.map(t => (
                <li key={t.topic} className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/50">
                  <span className="text-sm font-bold text-emerald-800 dark:text-emerald-400">{t.topic}</span>
                  <span className="text-[11px] font-black text-emerald-600 dark:text-emerald-500 bg-emerald-200 dark:bg-emerald-900 px-2 py-0.5 rounded-full">{t.avg_score}%</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-black text-[var(--ink-primary)] uppercase tracking-wider">
            Target Areas
          </h3>
          {weakTopics.length === 0 ? (
            <p className="text-sm font-medium text-[var(--ink-secondary)] py-4">No weak areas identified! Great job.</p>
          ) : (
            <ul className="space-y-3">
              {weakTopics.map(t => (
                <li key={t.topic} className="flex items-center justify-between p-3 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/50">
                  <span className="text-sm font-bold text-rose-800 dark:text-rose-400">{t.topic}</span>
                  <span className="text-[11px] font-black text-rose-600 dark:text-rose-500 bg-rose-200 dark:bg-rose-900 px-2 py-0.5 rounded-full">{t.avg_score}%</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
