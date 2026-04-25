import { notFound, redirect } from "next/navigation";

export const dynamic = "force-dynamic";

import { TopicIntroGate } from "@/components/TopicIntroGate";
import { SignOutButton } from "@/components/SignOutButton";
import { getSessionProfile } from "@/lib/session";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { fetchTopicIntro } from "@/lib/curriculum";

export default async function QuestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const profile = await getSessionProfile();

  if (!profile) {
    redirect("/login");
  }

  if (profile.role !== "student") {
    redirect("/parent-dashboard");
  }

  const routeParams = await params;
  const questId = Number(routeParams.id);

  if (!Number.isFinite(questId)) {
    notFound();
  }

  const supabase = getSupabaseAdminClient();
  const questResult = await supabase
    .from("quest")
    .select("id, title, topic, type, status, xp_reward")
    .eq("id", questId)
    .eq("student_id", profile.appUserId)
    .maybeSingle();

  const quest = questResult.data as {
    id: number | null;
    title: string | null;
    topic: string | null;
    type: string | null;
    status: string | null;
    xp_reward: number | null;
  } | null;

  if (!quest) {
    notFound();
  }

  const topicName = String(quest.topic ?? "General");
  const titleStr = String(quest.title ?? "");
  const levelMatch = titleStr.match(/Level (\d+)/i);
  const levelNum = levelMatch ? parseInt(levelMatch[1]!, 10) : 1;
  const difficulty: "easy" | "medium" | "hard" =
    levelNum === 1 ? "easy" : levelNum === 2 ? "medium" : "hard";

  const introData = await fetchTopicIntro(topicName);

  return (
    <main className="shell space-y-6">
      <header className="bg-[var(--panel-bg)] border border-[var(--panel-border)] rounded-2xl flex flex-wrap items-center justify-between gap-4 p-6 shadow-sm">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 dark:border-emerald-500/30 bg-emerald-100 dark:bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest">
            Story Mode Mission
          </span>
          <h1 className="mt-4 text-3xl font-black text-[var(--ink-primary)]">{String(quest.title ?? "Quest")}</h1>
          <p className="mt-2 text-sm font-medium text-[var(--ink-secondary)]">
            Topic: {topicName} · Reward: {Number(quest.xp_reward) || 0} XP
          </p>
        </div>
      </header>

      <TopicIntroGate
        questId={questId}
        topic={topicName}
        levelNum={levelNum}
        difficulty={difficulty}
        intro={introData}
      />
    </main>
  );
}