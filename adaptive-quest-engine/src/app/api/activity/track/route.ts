import { NextResponse } from "next/server";
import { z } from "zod";

import { getSessionProfile } from "@/lib/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const schema = z.object({
  sessionId: z.number().int().positive().nullable().optional(),
  timeSpentMinutes: z.number().min(0),
  inactiveMinutes: z.number().min(0),
});

export async function POST(request: Request) {
  const profile = await getSessionProfile();

  if (!profile || profile.role !== "student") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json().catch(() => null);
  const parsed = schema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid activity payload." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();

  const insertResult = await supabase.from("activity_log").insert({
    student_id: profile.appUserId,
    session_id: parsed.data.sessionId ?? null,
    time_spent_minutes: parsed.data.timeSpentMinutes,
    inactive_minutes: parsed.data.inactiveMinutes,
    date: new Date().toISOString().slice(0, 10),
  });

  if (insertResult.error) {
    return NextResponse.json({ error: insertResult.error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}