import { NextResponse } from "next/server";
import { z } from "zod";

import { generateStudentInsight } from "@/lib/gemini";
import { getSessionProfile } from "@/lib/session";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

const schema = z.object({
  studentId: z.number().int().positive(),
});

function asNumber(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export async function POST(request: Request) {
  const supabaseAdmin = getSupabaseAdminClient();

  const profile = await getSessionProfile();

  if (!profile || profile.role !== "parent") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json().catch(() => null);
  const parsed = schema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid student id." }, { status: 400 });
  }

  const studentId = parsed.data.studentId;

  const linkCheck = await supabaseAdmin
    .from("parent_student_link")
    .select("id")
    .eq("parent_id", profile.appUserId)
    .eq("student_id", studentId)
    .maybeSingle();

  if (!linkCheck.data) {
    return NextResponse.json(
      { error: "You can only request insights for linked students." },
      { status: 403 },
    );
  }

  const [topicResult, attendanceResult, focusResult] = await Promise.all([
    supabaseAdmin
      .from("topic_performance")
      .select("topic, avg_score, level")
      .eq("student_id", studentId),
    supabaseAdmin
      .from("attendance")
      .select("status")
      .eq("student_id", studentId),
    supabaseAdmin
      .from("activity_log")
      .select("time_spent_minutes, inactive_minutes")
      .eq("student_id", studentId)
      .order("date", { ascending: false })
      .limit(14),
  ]);

  const topicRows = (topicResult.data ?? []) as Array<{
    topic: string | null;
    avg_score: number | null;
    level: string | null;
  }>;

  const attendanceRows = (attendanceResult.data ?? []) as Array<{
    status: string | null;
  }>;

  const focusRows = (focusResult.data ?? []) as Array<{
    time_spent_minutes: number | null;
    inactive_minutes: number | null;
  }>;

  const present = attendanceRows.filter((row) => row.status === "PRESENT").length;
  const late = attendanceRows.filter((row) => row.status === "LATE").length;
  const attendanceRate =
    attendanceRows.length === 0
      ? 0
      : Number((((present + late * 0.7) / attendanceRows.length) * 100).toFixed(1));

  const focus = focusRows.reduce(
    (acc, row) => {
      acc.timeSpentMinutes += asNumber(row.time_spent_minutes);
      acc.inactiveMinutes += asNumber(row.inactive_minutes);
      return acc;
    },
    { timeSpentMinutes: 0, inactiveMinutes: 0 },
  );

  let insight;
  try {
    insight = await generateStudentInsight({
      topicScores: topicRows.map((row) => ({
        topic: String(row.topic ?? ""),
        avg_score: asNumber(row.avg_score),
        level: String(row.level ?? "medium"),
      })),
      attendanceRate,
      focus,
    });
  } catch (error: any) {
    console.error("Gemini Insight Error:", error);
    return NextResponse.json(
      { error: "AI Generation Failed: " + (error?.message || "Unknown error") },
      { status: 500 }
    );
  }

  const insertResult = await supabaseAdmin
    .from("ai_insights")
    .insert({
      student_id: studentId,
      summary: insight.summary,
      suggestions: insight.suggestions.join("\n"),
      generated_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (insertResult.error) {
    return NextResponse.json({ error: insertResult.error.message }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    id: Number(insertResult.data.id),
    insight,
  });
}