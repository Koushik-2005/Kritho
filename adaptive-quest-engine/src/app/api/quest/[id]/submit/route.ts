import { NextResponse } from "next/server";
import { z } from "zod";

import {
  calculateNextStreak,
  getQuestTitle,
  levelToQuestType,
  normalizeXpToLevel,
  percentageToLevel,
} from "@/lib/game";
import { getSessionProfile } from "@/lib/session";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import type { PerformanceLevel } from "@/lib/types";

const answerPayloadSchema = z.object({
  answers: z.array(z.string()),
  questions: z
    .array(
      z.object({
        question: z.string(),
        options: z.array(z.string()).length(4),
        correctAnswer: z.string(),
        explanation: z.string(),
        difficulty: z.enum(["easy", "medium", "hard"]),
      }),
    )
    .min(1)
    .max(5),
  timeSpentMinutes: z.number().min(0).default(5),
  inactiveMinutes: z.number().min(0).default(0),
});

const nextQuestXpReward: Record<"remedial" | "practice" | "boss", number> = {
  remedial: 20,
  practice: 35,
  boss: 60,
};

function normalizeAnswer(value: string): string {
  return value.trim().toLowerCase();
}

function parseLevel(rawLevel: unknown): PerformanceLevel {
  if (rawLevel === "weak" || rawLevel === "medium" || rawLevel === "strong") {
    return rawLevel;
  }

  return "medium";
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const profile = await getSessionProfile();

  if (!profile || profile.role !== "student") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const params = await context.params;
  const questId = Number(params.id);

  if (!Number.isFinite(questId)) {
    return NextResponse.json({ error: "Invalid quest id." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = answerPayloadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid submission payload.", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { answers, questions, timeSpentMinutes, inactiveMinutes } = parsed.data;

  if (answers.length !== questions.length) {
    return NextResponse.json(
      { error: "Answer count must match question count." },
      { status: 400 },
    );
  }

  const supabase = getSupabaseAdminClient();

  const questResult = await supabase
    .from("quest")
    .select("id, topic, xp_reward, type, status")
    .eq("id", questId)
    .eq("student_id", profile.appUserId)
    .maybeSingle();

  const quest = questResult.data as {
    topic: string | null;
    xp_reward: number | null;
    status: string | null;
  } | null;

  if (!quest) {
    return NextResponse.json({ error: "Quest not found." }, { status: 404 });
  }

  const isAlreadyCompleted = quest.status === "completed";

  const score = questions.reduce((accumulator, question, index) => {
    const answer = answers[index] ?? "";
    if (normalizeAnswer(answer) === normalizeAnswer(question.correctAnswer)) {
      return accumulator + 1;
    }

    return accumulator;
  }, 0);

  const total = questions.length;
  const percentage = Number(((score / total) * 100).toFixed(2));
  const passed = score >= 1;

  const topic = String(quest.topic ?? "General");

  const existingPerformanceResult = await supabase
    .from("topic_performance")
    .select("id, avg_score, level")
    .eq("student_id", profile.appUserId)
    .eq("topic", topic)
    .maybeSingle();

  const existingPerformance = existingPerformanceResult.data as {
    id: number | null;
    avg_score: number | null;
    level: string | null;
  } | null;

  const existingAverage = Number(existingPerformance?.avg_score) || 0;
  const nextAverage = existingPerformance
    ? Number(((existingAverage + percentage) / 2).toFixed(2))
    : percentage;

  const nextPerformanceLevel = percentageToLevel(nextAverage);

  if (existingPerformance?.id != null) {
    const updateResult = await supabase
      .from("topic_performance")
      .update({ avg_score: nextAverage, level: nextPerformanceLevel })
      .eq("id", Number(existingPerformance.id));

    if (updateResult.error) {
      return NextResponse.json({ error: updateResult.error.message }, { status: 400 });
    }
  } else {
    const insertResult = await supabase.from("topic_performance").insert({
      student_id: profile.appUserId,
      topic,
      avg_score: nextAverage,
      level: nextPerformanceLevel,
    });

    if (insertResult.error) {
      return NextResponse.json({ error: insertResult.error.message }, { status: 400 });
    }
  }

  let nextQuestId: number | undefined;

  if (passed && !isAlreadyCompleted) {
    const progressResult = await supabase
      .from("student_progress")
      .select("xp, level, streak_days, last_active")
      .eq("student_id", profile.appUserId)
      .maybeSingle();

    const progress = progressResult.data as {
      xp: number | null;
      level: number | null;
      streak_days: number | null;
      last_active: string | null;
    } | null;

    const now = new Date();
    const xpReward = Number(quest.xp_reward) || 20;

    if (progress) {
      const currentXp = Number(progress.xp) || 0;
      const nextXp = currentXp + xpReward;
      const nextLevel = normalizeXpToLevel(nextXp);
      const nextStreak = calculateNextStreak(
        progress.last_active,
        Number(progress.streak_days) || 0,
        now,
      );

      const updateProgressResult = await supabase
        .from("student_progress")
        .update({
          xp: nextXp,
          level: nextLevel,
          streak_days: nextStreak,
          last_active: now.toISOString().slice(0, 10),
        })
        .eq("student_id", profile.appUserId);

      if (updateProgressResult.error) {
        return NextResponse.json(
          { error: updateProgressResult.error.message },
          { status: 400 },
        );
      }
    } else {
      const insertProgressResult = await supabase.from("student_progress").insert({
        student_id: profile.appUserId,
        xp: xpReward,
        level: normalizeXpToLevel(xpReward),
        streak_days: 1,
        last_active: now.toISOString().slice(0, 10),
      });

      if (insertProgressResult.error) {
        return NextResponse.json(
          { error: insertProgressResult.error.message },
          { status: 400 },
        );
      }
    }

    const completeQuestResult = await supabase
      .from("quest")
      .update({ status: "completed" })
      .eq("id", questId)
      .eq("student_id", profile.appUserId);

    if (completeQuestResult.error) {
      return NextResponse.json({ error: completeQuestResult.error.message }, { status: 400 });
    }

    const nextQuestType = levelToQuestType(nextPerformanceLevel);

    const lockedQuestSearch = await supabase
      .from("quest")
      .select("id")
      .eq("student_id", profile.appUserId)
      .eq("topic", topic)
      .eq("status", "locked")
      .order("id", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (lockedQuestSearch.data) {
      const lockedQuestId = lockedQuestSearch.data.id;
      const updateNextQuestResult = await supabase
        .from("quest")
        .update({
          status: "active",
          type: nextQuestType,
          title: getQuestTitle(topic, nextQuestType),
          xp_reward: nextQuestXpReward[nextQuestType],
        })
        .eq("id", lockedQuestId)
        .select("id")
        .single();

      if (updateNextQuestResult.error) {
        return NextResponse.json({ error: updateNextQuestResult.error.message }, { status: 400 });
      }
      nextQuestId = Number(updateNextQuestResult.data?.id);
    }
    // Note: We intentionally removed the 'else { insert }' block here to prevent infinite level generation. 
    // If there are no more locked nodes for this topic, the topic is officially Completed.
  } else if (passed && isAlreadyCompleted) {
    const activeQuestSearch = await supabase
      .from("quest")
      .select("id")
      .eq("student_id", profile.appUserId)
      .eq("topic", topic)
      .eq("status", "active")
      .order("id", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (activeQuestSearch.data) {
      nextQuestId = Number(activeQuestSearch.data.id);
    } else {
      // Map is stuck: there are no active quests. Try to unlock the next chronological locked one.
      const nextQuestType = levelToQuestType(nextPerformanceLevel);
      const lockedQuestSearch = await supabase
        .from("quest")
        .select("id")
        .eq("student_id", profile.appUserId)
        .eq("topic", topic)
        .eq("status", "locked")
        .order("id", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (lockedQuestSearch.data) {
        const lockedQuestId = lockedQuestSearch.data.id;
        const updateNextQuestResult = await supabase
          .from("quest")
          .update({
            status: "active",
            type: nextQuestType,
            title: getQuestTitle(topic, nextQuestType),
            xp_reward: nextQuestXpReward[nextQuestType],
          })
          .eq("id", lockedQuestId)
          .select("id")
          .single();

        if (!updateNextQuestResult.error) {
          nextQuestId = Number(updateNextQuestResult.data?.id);
        }
      }
    }
  }

  const nowLog = new Date();
  await supabase.from("activity_log").insert({
    student_id: profile.appUserId,
    session_id: null,
    time_spent_minutes: timeSpentMinutes,
    inactive_minutes: inactiveMinutes,
    date: nowLog.toISOString().slice(0, 10),
  });

  await supabase.from("quest_attempt").insert({
    quest_id: questId,
    student_id: profile.appUserId,
    score,
    total,
    percentage,
  });

  return NextResponse.json({
    ok: true,
    passed,
    score,
    total,
    percentage,
    performanceLevel: parseLevel(nextPerformanceLevel),
    nextQuestId,
  });
}