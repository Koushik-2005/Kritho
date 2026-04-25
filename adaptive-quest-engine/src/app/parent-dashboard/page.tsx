import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

import { AttendanceChart } from "@/components/AttendanceChart";
import { GenerateInsightButton } from "@/components/GenerateInsightButton";
import { GradesChart } from "@/components/GradesChart";
import { InsightCard } from "@/components/InsightCard";
import { LinkStudentForm } from "@/components/LinkStudentForm";
import { SignOutButton } from "@/components/SignOutButton";
import { getParentDashboardData } from "@/lib/dashboard";
import { getSessionProfile } from "@/lib/session";

export default async function ParentDashboardPage() {
  const profile = await getSessionProfile();

  if (!profile) {
    redirect("/login");
  }

  if (profile.role !== "parent") {
    redirect("/student-dashboard");
  }

  const data = await getParentDashboardData(profile.appUserId);

  return (
    <main className="shell space-y-6">
      <header className="panel card-glow flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <span className="hero-chip">Parent Observatory</span>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">Family Learning Pulse</h1>
          <p className="mt-1 text-sm text-slate-600">
            Attendance, grades, focus, and Gemini-powered recommendations in one view.
          </p>
        </div>
        <SignOutButton />
      </header>

      <LinkStudentForm />

      {data.children.length === 0 ? (
        <section className="panel card-glow p-6">
          <h2 className="text-xl font-semibold text-slate-900">No linked students yet</h2>
          <p className="mt-2 text-sm text-slate-600">
            Use the link form above to connect with your child&apos;s account.
          </p>
        </section>
      ) : (
        data.children.map((child) => (
          <section key={child.studentId} className="panel card-glow space-y-5 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-2xl font-semibold text-slate-900">{child.username}</h2>
                <p className="text-sm text-slate-600">Student ID: {child.studentId}</p>
                <div className="flex items-center gap-6 mt-4">
                  <div className="flex flex-col">
                    <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">Quest Level</span>
                    <span className="text-xl font-bold text-cyan-600">{child.progress.level}</span>
                  </div>
                  <div className="flex flex-col">
                     <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">Total XP</span>
                     <span className="text-xl font-bold text-amber-500">{child.progress.xp}</span>
                  </div>
                  <div className="flex flex-col">
                     <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">Active Streak</span>
                     <span className="text-xl font-bold text-rose-500">{child.progress.streak_days} 🔥</span>
                  </div>
                </div>
              </div>
              <GenerateInsightButton studentId={child.studentId} />
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <AttendanceChart
                present={child.attendance.present}
                absent={child.attendance.absent}
                late={child.attendance.late}
              />
              <GradesChart grades={child.grades} />
              <section className="panel card-glow p-5">
                <h3 className="text-lg font-semibold text-slate-900">Topic Performance</h3>
                <ul className="mt-4 space-y-2 text-sm text-slate-700">
                  {child.topicPerformance.length === 0 ? (
                    <li className="text-slate-500">No topic data available.</li>
                  ) : (
                    child.topicPerformance.slice(0, 8).map((topic) => (
                      <li
                        key={topic.topic}
                        className="flex items-center justify-between rounded-lg bg-slate-100 px-3 py-2"
                      >
                        <span>{topic.topic}</span>
                        <span className="font-semibold capitalize">{topic.level}</span>
                      </li>
                    ))
                  )}
                </ul>
              </section>
              <section className="panel card-glow p-5">
                <h3 className="text-lg font-semibold text-slate-900">Focus Data</h3>
                <p className="mt-3 text-sm text-slate-700">
                  Active: {child.focus.timeSpentMinutes} min
                </p>
                <p className="text-sm text-slate-700">
                  Inactive: {child.focus.inactiveMinutes} min
                </p>
                <p className="mt-4 text-2xl font-bold text-cyan-700">
                  {child.attendance.rate.toFixed(1)}%
                </p>
                <p className="text-xs uppercase tracking-[0.16em] text-slate-500">
                  Attendance score
                </p>
              </section>
            </div>

            {child.insight ? (
              <InsightCard
                summary={child.insight.summary}
                suggestions={child.insight.suggestions}
                generatedAt={child.insight.generatedAt}
              />
            ) : (
              <section className="panel card-glow p-5 text-sm text-slate-600">
                No AI insight stored yet. Click &quot;Generate AI Insight&quot; to create one.
              </section>
            )}
          </section>
        ))
      )}
    </main>
  );
}