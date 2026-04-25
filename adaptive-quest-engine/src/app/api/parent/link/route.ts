import { NextResponse } from "next/server";
import { z } from "zod";

import { getSessionProfile } from "@/lib/session";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

const schema = z.object({
  studentUsername: z.string().trim().min(3).max(40),
});

export async function POST(request: Request) {
  const supabaseAdmin = getSupabaseAdminClient();

  const profile = await getSessionProfile();

  if (!profile || profile.role !== "parent") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const payload = await request.json().catch(() => null);
  const parsed = schema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid student username." }, { status: 400 });
  }

  const studentResult = await supabaseAdmin
    .from("user")
    .select("id")
    .eq("username", parsed.data.studentUsername)
    .eq("role", "student")
    .maybeSingle();

  if (!studentResult.data) {
    return NextResponse.json(
      { error: "Student not found for the given username." },
      { status: 404 },
    );
  }

  const linkResult = await supabaseAdmin.from("parent_student_link").upsert(
    {
      parent_id: profile.appUserId,
      student_id: Number(studentResult.data.id),
    },
    {
      onConflict: "parent_id,student_id",
    },
  );

  if (linkResult.error) {
    return NextResponse.json({ error: linkResult.error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, studentId: Number(studentResult.data.id) });
}