import { NextResponse } from "next/server";
import { getSessionProfile } from "@/lib/session";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const profile = await getSessionProfile();
  if (!profile) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = getSupabaseAdminClient();

  // 1. Get the school_id of the logged-in user
  const userResult = await supabase
    .from("user")
    .select("school_id")
    .eq("id", profile.appUserId)
    .single();

  if (userResult.error || !userResult.data) {
    return NextResponse.json({ entries: [] }); // graceful fallback
  }

  const schoolId = userResult.data.school_id;

  // 2. Get all users in the same school (avoid joining "user" via PostgREST — use two separate queries)
  const schoolUsersResult = await supabase
    .from("user")
    .select("id, username")
    .eq("school_id", schoolId)
    .eq("role", "student");

  if (schoolUsersResult.error || !schoolUsersResult.data?.length) {
    return NextResponse.json({ entries: [] });
  }

  const studentIds = schoolUsersResult.data.map((u) => u.id);
  const usernameMap = Object.fromEntries(
    schoolUsersResult.data.map((u) => [u.id, u.username])
  );

  // 3. Get progress for those students
  const progressResult = await supabase
    .from("student_progress")
    .select("student_id, xp, level, streak_days")
    .in("student_id", studentIds)
    .order("xp", { ascending: false })
    .limit(20);

  if (progressResult.error) {
    return NextResponse.json({ error: progressResult.error.message }, { status: 500 });
  }

  const entries = (progressResult.data ?? []).map((row, index) => ({
    rank: index + 1,
    studentId: row.student_id,
    username: usernameMap[row.student_id] ?? "Unknown",
    xp: row.xp,
    level: row.level,
    streakDays: row.streak_days,
    isMe: row.student_id === profile.appUserId,
  }));

  return NextResponse.json({ entries });
}
