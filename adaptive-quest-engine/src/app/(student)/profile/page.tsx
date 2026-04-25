import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/session";
import { getStudentDashboardData } from "@/lib/dashboard";
import { User, Trophy, Flame, Heart, Target } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const profile = await getSessionProfile();
  if (!profile) redirect("/login");

  const data = await getStudentDashboardData(profile.appUserId);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-black text-[var(--ink-primary)] capitalize">
          Student Profile 👤
        </h1>
        <p className="text-sm font-medium text-[var(--ink-secondary)]">
          Manage your account details and view your global statistics.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Profile Card */}
        <div className="col-span-1 md:col-span-1">
          <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-6 shadow-sm flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-cyan-400 to-[var(--accent-base)] shadow-lg shadow-emerald-500/20 border-4 border-white dark:border-slate-800 flex items-center justify-center text-white font-black text-4xl mb-4">
              {profile?.username?.charAt(0)?.toUpperCase() || "S"}
            </div>
            <h2 className="text-xl font-bold text-[var(--ink-primary)]">{profile?.username || "Student"}</h2>
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 dark:border-emerald-500/30 bg-emerald-100 dark:bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              Lv. {data.progress.level} Student
            </span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="col-span-1 md:col-span-2 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-5 shadow-sm flex items-center gap-4">
              <div className="p-3 rounded-xl bg-amber-100 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400">
                <Trophy size={24} />
              </div>
              <div>
                <p className="text-2xl font-black text-[var(--ink-primary)] leading-none">{data.progress.xp}</p>
                <p className="text-xs font-bold text-[var(--ink-secondary)] uppercase tracking-wider mt-1">Total XP</p>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-5 shadow-sm flex items-center gap-4">
              <div className="p-3 rounded-xl bg-orange-100 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400">
                <Flame size={24} />
              </div>
              <div>
                <p className="text-2xl font-black text-[var(--ink-primary)] leading-none">{data.progress.streak_days}</p>
                <p className="text-xs font-bold text-[var(--ink-secondary)] uppercase tracking-wider mt-1">Day Streak</p>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-5 shadow-sm flex items-center gap-4">
              <div className="p-3 rounded-xl bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400">
                <Target size={24} />
              </div>
              <div>
                <p className="text-2xl font-black text-[var(--ink-primary)] leading-none">{data.focusSummary.timeSpentMinutes} <span className="text-sm">min</span></p>
                <p className="text-xs font-bold text-[var(--ink-secondary)] uppercase tracking-wider mt-1">Active Time</p>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] p-5 shadow-sm flex items-center gap-4">
              <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400">
                <Heart size={24} />
              </div>
              <div>
                <p className="text-2xl font-black text-[var(--ink-primary)] leading-none">Healthy</p>
                <p className="text-xs font-bold text-[var(--ink-secondary)] uppercase tracking-wider mt-1">Focus State</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
