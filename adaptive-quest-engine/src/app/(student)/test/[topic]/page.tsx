import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

import { TestRunner } from "@/components/TestRunner";
import { SignOutButton } from "@/components/SignOutButton";
import { getSessionProfile } from "@/lib/session";
import { CURRICULUM_FALLBACK } from "@/lib/dashboard";
import { fetchTopicIntro } from "@/lib/curriculum";

export default async function TestPage({
  params,
}: {
  params: Promise<{ topic: string }>;
}) {
  const profile = await getSessionProfile();

  if (!profile) redirect("/login");
  if (profile.role !== "student") redirect("/parent-dashboard");

  const { topic: rawTopic } = await params;
  const topic = decodeURIComponent(rawTopic);

  const allTopics = CURRICULUM_FALLBACK.flatMap(s => s.topics);
  if (!allTopics.includes(topic)) redirect("/student-dashboard");

  const intro = await fetchTopicIntro(topic);
  const TIME_LIMIT = 900; // 15 minutes

  return (
    <main className="shell space-y-6 pb-16">
      <header className="panel card-glow flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <span className="hero-chip">📝 Test Mode</span>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">{topic} — Full Test</h1>
          <p className="mt-1 text-sm text-slate-600">
            {intro.subject} · 9 questions · 15 min timer · Mixed difficulty
          </p>
        </div>
        <SignOutButton />
      </header>

      {/* Instructions banner */}
      <div className="panel card-glow p-5 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex items-start gap-4">
        <span className="text-2xl flex-shrink-0">⚠️</span>
        <div className="text-sm text-indigo-800 space-y-1">
          <p className="font-bold">Test Mode Instructions</p>
          <ul className="space-y-0.5 list-disc list-inside text-indigo-700">
            <li>9 questions: 3 easy, 3 medium, 3 hard (mixed order)</li>
            <li>You have <strong>15 minutes</strong>. The test auto-submits when time runs out.</li>
            <li>Answers are locked once submitted — no going back.</li>
            <li>You earn <strong>5 XP per correct answer</strong> (max 45 XP).</li>
          </ul>
        </div>
      </div>

      <TestRunner topic={topic} timeLimitSeconds={TIME_LIMIT} />
    </main>
  );
}
