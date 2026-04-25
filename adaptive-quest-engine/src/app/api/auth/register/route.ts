import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";

import { getSupabaseAdminClient } from "@/lib/supabase/admin";

const registerSchema = z.object({
  authUserId: z.string().uuid(),
  username: z.string().trim().min(3).max(40),
  password: z.string().min(8),
  role: z.enum(["student", "parent"]),
  schoolId: z.number().int().nonnegative(),
  studentUsername: z.string().trim().min(3).max(40).optional(),
});

export async function POST(request: Request) {
  const supabaseAdmin = getSupabaseAdminClient();

  const payload = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request payload", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { authUserId, username, password, role, schoolId, studentUsername } =
    parsed.data;

  const passwordHash = await bcrypt.hash(password, 10);

  const insertResult = await supabaseAdmin
    .from("user")
    .insert({
      username,
      password: passwordHash,
      role,
      school_id: schoolId,
    })
    .select("id")
    .single();

  if (insertResult.error || !insertResult.data) {
    return NextResponse.json(
      {
        error:
          insertResult.error?.message ??
          "Unable to create application profile. Username might already exist.",
      },
      { status: 400 },
    );
  }

  const appUserId = Number(insertResult.data.id);

  const authUpdateResult = await supabaseAdmin.auth.admin.updateUserById(
    authUserId,
    {
      user_metadata: {
        role,
        app_user_id: appUserId,
      },
    },
  );

  if (authUpdateResult.error) {
    return NextResponse.json(
      { error: authUpdateResult.error.message },
      { status: 500 },
    );
  }

  if (role === "parent" && studentUsername) {
    const studentResult = await supabaseAdmin
      .from("user")
      .select("id")
      .eq("username", studentUsername)
      .eq("role", "student")
      .maybeSingle();

    if (studentResult.data) {
      await supabaseAdmin
        .from("parent_student_link")
        .upsert(
          {
            parent_id: appUserId,
            student_id: Number(studentResult.data.id),
          },
          { onConflict: "parent_id,student_id" },
        );
    }
  }

  if (role === "student") {
    await supabaseAdmin.from("student_progress").upsert(
      {
        student_id: appUserId,
        xp: 0,
        level: 1,
        streak_days: 0,
        last_active: new Date().toISOString().slice(0, 10),
      },
      { onConflict: "student_id" },
    );
  }

  return NextResponse.json({ ok: true, appUserId });
}