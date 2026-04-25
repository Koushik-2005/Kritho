import { NextResponse } from "next/server";
import { z } from "zod";

import { getSessionProfile } from "@/lib/session";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { calculateNextStreak, normalizeXpToLevel } from "@/lib/game";

const testSubmitSchema = z.object({
  answers: z.array(z.string()),
  questions: z.array(
    z.object({
      question: z.string(),
      options: z.array(z.string()).length(4),
      correctAnswer: z.string(),
      explanation: z.string(),
      difficulty: z.enum(["easy", "medium", "hard"]),
    }),
  ).min(1).max(12),
  timeTakenSeconds: z.number().min(0),
  topic: z.string(),
});

function normalizeAnswer(value: string): string {
  return value.trim().toLowerCase();
}

export async function POST(
  request: Request,
  context: { params: Promise<{ topic: string }> },
) {
  const profile = await getSessionProfile();

  if (!profile || profile.role !== "student") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const params = await context.params;
  const topic = decodeURIComponent(params.topic);

  const body = await request.json().catch(() => null);
  const parsed = testSubmitSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid test submission.", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { answers, questions, timeTakenSeconds } = parsed.data;

  // ── Score calculation ──────────────────────────────────────────
  const results = questions.map((q, i) => {
    const given = answers[i] ?? "";
    const correct = normalizeAnswer(given) === normalizeAnswer(q.correctAnswer);
    return { ...q, givenAnswer: given, correct };
  });

  const score = results.filter(r => r.correct).length;
  const total = results.length;
  const accuracy = Math.round((score / total) * 100);
  const speedQpm = timeTakenSeconds > 0
    ? Number((score / (timeTakenSeconds / 60)).toFixed(2))
    : 0;

  // ── Strength analysis by difficulty ───────────────────────────
  const byDifficulty = { easy: { correct: 0, total: 0 }, medium: { correct: 0, total: 0 }, hard: { correct: 0, total: 0 } };
  for (const r of results) {
    byDifficulty[r.difficulty].total++;
    if (r.correct) byDifficulty[r.difficulty].correct++;
  }

  const strengths: string[] = [];
  const weakAreas: string[] = [];
  for (const [diff, stats] of Object.entries(byDifficulty)) {
    if (stats.total === 0) continue;
    const pct = (stats.correct / stats.total) * 100;
    if (pct >= 67) strengths.push(`${diff} questions`);
    else weakAreas.push(`${diff} questions`);
  }

  // ── Adaptive recommendation ────────────────────────────────────
  let adaptiveNote = "";
  if (accuracy >= 80) {
    adaptiveNote = "Outstanding! Your next quests will include more advanced problems to keep challenging you.";
  } else if (accuracy >= 50) {
    adaptiveNote = "Good effort! Keep practising the medium-level questions to level up your skills.";
  } else {
    adaptiveNote = "Don't worry! Review the key concepts and retry the easier questions first before moving on.";
  }

  // ── Persist activity log ──────────────────────────────────────
  const supabase = getSupabaseAdminClient();

  await supabase.from("activity_log").insert({
    student_id: profile.appUserId,
    session_id: null,
    time_spent_minutes: Math.max(1, Math.ceil(timeTakenSeconds / 60)),
    inactive_minutes: 0,
    date: new Date().toISOString().slice(0, 10),
  });

  // ── Persist full test result to test_attempt ───────────────────
  const perQuestionResults = results.map(r => ({
    question:      r.question,
    givenAnswer:   r.givenAnswer,
    correctAnswer: r.correctAnswer,
    explanation:   r.explanation,
    difficulty:    r.difficulty,
    correct:       r.correct,
  }));

  const testAttemptInsert = await supabase.from("test_attempt").insert({
    student_id:      profile.appUserId,
    topic,
    score,
    total,
    accuracy,
    time_taken_secs: timeTakenSeconds,
    speed_qpm:       speedQpm,
    xp_earned:       score * 5,
    strengths:       strengths,
    weak_areas:      weakAreas,
    results:         perQuestionResults,
  });

  if (testAttemptInsert.error) {
    // Non-fatal: log but don't fail the response
    console.error("[test/submit] Failed to save test_attempt:", testAttemptInsert.error.message);
  }

  // Update topic_performance with rolling average
  const existingPerfResult = await supabase
    .from("topic_performance")
    .select("id, avg_score")
    .eq("student_id", profile.appUserId)
    .eq("topic", topic)
    .maybeSingle();

  const existingAvg = Number(existingPerfResult.data?.avg_score) || 0;
  const nextAvg = existingPerfResult.data
    ? Number(((existingAvg + accuracy) / 2).toFixed(2))
    : accuracy;
  const nextPerfLevel = nextAvg >= 70 ? "strong" : nextAvg >= 40 ? "medium" : "weak";

  if (existingPerfResult.data?.id != null) {
    await supabase
      .from("topic_performance")
      .update({ avg_score: nextAvg, level: nextPerfLevel })
      .eq("id", Number(existingPerfResult.data.id));
  } else {
    await supabase.from("topic_performance").insert({
      student_id: profile.appUserId,
      topic,
      avg_score: nextAvg,
      level: nextPerfLevel,
    });
  }

  // Grant small XP bonus for completing a test (5 XP per correct answer)
  const xpBonus = score * 5;
  if (xpBonus > 0) {
    const progressResult = await supabase
      .from("student_progress")
      .select("xp, level, streak_days, last_active")
      .eq("student_id", profile.appUserId)
      .maybeSingle();

    if (progressResult.data) {
      const now = new Date();
      const currentXp = Number(progressResult.data.xp) || 0;
      const nextXp = currentXp + xpBonus;
      const nextStreak = calculateNextStreak(
        progressResult.data.last_active,
        Number(progressResult.data.streak_days) || 0,
        now,
      );
      await supabase
        .from("student_progress")
        .update({
          xp: nextXp,
          level: normalizeXpToLevel(nextXp),
          streak_days: nextStreak,
          last_active: now.toISOString().slice(0, 10),
        })
        .eq("student_id", profile.appUserId);
    }
  }

  return NextResponse.json({
    ok: true,
    score,
    total,
    accuracy,
    timeTakenSeconds,
    speedQpm,
    strengths,
    weakAreas,
    adaptiveNote,
    xpEarned: xpBonus,
    results: results.map(r => ({
      question: r.question,
      givenAnswer: r.givenAnswer,
      correctAnswer: r.correctAnswer,
      explanation: r.explanation,
      difficulty: r.difficulty,
      correct: r.correct,
    })),
  });
}
