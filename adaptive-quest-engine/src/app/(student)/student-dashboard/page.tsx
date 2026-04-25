import { redirect } from "next/navigation";
import { QuestSagaMap } from "@/components/QuestSagaMap";
import { getStudentDashboardData } from "@/lib/dashboard";
import { getSessionProfile } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function StudentDashboardPage() {
  const profile = await getSessionProfile();

  if (!profile) redirect("/login");
  if (profile.role !== "student") redirect("/parent-dashboard");

  const data = await getStudentDashboardData(profile.appUserId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-black text-[var(--ink-primary)] capitalize">
          Quest Map 🗺️
        </h1>
        <p className="text-sm font-medium text-[var(--ink-secondary)]">
          Follow your learning path and conquer new topics to level up.
        </p>
      </div>

      {data?.debug_error && (
        <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-4 text-sm font-semibold text-rose-700 dark:text-rose-400">
          ⚠️ {data.debug_error}
        </div>
      )}

      <div className="space-y-4">
        <div className="flex items-center justify-between px-2">
          <h2 className="text-xl font-black text-[var(--ink-primary)]">⚔️ Current Modules</h2>
          <span className="rounded-full border border-[var(--panel-border)] bg-[var(--panel-bg)] px-3 py-1 text-xs font-bold text-[var(--ink-secondary)] shadow-sm">
            {(data?.curriculum || []).reduce((s, sub) => s + (sub?.topics?.length || 0), 0)} topics
          </span>
        </div>
        {!data?.curriculum || data.curriculum.length === 0 ? (
          <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)]/60 p-8 text-center text-sm font-medium text-[var(--ink-secondary)] shadow-sm">
            Your curriculum map is empty. Please contact an instructor or refresh.
          </div>
        ) : (
          <QuestSagaMap curriculum={data.curriculum} />
        )}
      </div>
    </div>
  );
}