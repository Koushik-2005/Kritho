import { NextResponse } from "next/server";

import { generateQuestQuestions } from "@/lib/gemini";
import { CURRICULUM_FALLBACK } from "@/lib/dashboard";
import { degradeDifficulty, levelToDifficulty } from "@/lib/game";
import { getSessionProfile } from "@/lib/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import type { PerformanceLevel } from "@/lib/types";

function parseLevel(rawLevel: unknown): PerformanceLevel {
  if (rawLevel === "weak" || rawLevel === "medium" || rawLevel === "strong") {
    return rawLevel;
  }

  return "medium";
}

export async function POST(
  _request: Request,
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

  const supabase = getSupabaseAdminClient();

  const questResult = await supabase
    .from("quest")
    .select("id, title, topic, type, status")
    .eq("id", questId)
    .eq("student_id", profile.appUserId)
    .maybeSingle();

  if (!questResult.data) {
    return NextResponse.json({ error: "Quest not found." }, { status: 404 });
  }

  const topicName = String(questResult.data.topic ?? "General");

  const [focusResult] = await Promise.all([
    supabase
      .from("activity_log")
      .select("time_spent_minutes, inactive_minutes")
      .eq("student_id", profile.appUserId)
      .order("date", { ascending: false })
      .limit(10),
  ]);

  const focusSummary = (focusResult.data ?? []).reduce(
    (acc, row) => {
      acc.time += Number(row.time_spent_minutes) || 0;
      acc.inactive += Number(row.inactive_minutes) || 0;
      return acc;
    },
    { time: 0, inactive: 0 },
  );

  const inactivityRate = focusSummary.time <= 0 ? 0 : focusSummary.inactive / focusSummary.time;
  const highInactivity = inactivityRate >= 0.35;

  const titleStr = String(questResult.data.title || "");
  const match = titleStr.match(/Level (\d+)/i);
  let difficulty: "easy" | "medium" | "hard" = "medium";
  
  if (match) {
    const levelNum = parseInt(match[1]!, 10);
    // Simple progression mapping based on Candy Crush style
    // 1 -> easy, 2 -> medium, 3 -> hard, 4 -> easy ...
    const rank = (levelNum - 1) % 3;
    if (rank === 0) difficulty = "easy";
    else if (rank === 1) difficulty = "medium";
    else difficulty = "hard";
  } else if (questResult.data.type === "remedial") {
     difficulty = "easy";
  } else if (questResult.data.type === "boss") {
     difficulty = "hard";
  }

  // Still respect inactivity for the number of questions, but don't degrade the rigid level difficulty
  const questionCount: 2 | 3 = highInactivity ? 2 : 3;

  const matchedCurriculum = CURRICULUM_FALLBACK.find(c => c.topics.includes(topicName));
  const finalSubject = matchedCurriculum ? matchedCurriculum.subject : "General Curriculum";

  let questions;
  try {
    questions = await generateQuestQuestions({
      gradeLabel: "Class 10",
      subject: finalSubject,
      topic: topicName,
      difficulty,
      questionCount,
    });
  } catch (error: any) {
    console.error("Gemini Quest Gen Error:", error);
    return NextResponse.json(
      { error: "AI Generation Failed: " + (error?.message || "Unknown error") },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    topic: topicName,
    difficulty,
    questionCount,
    questions,
  });
}