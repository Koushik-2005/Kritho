import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { SessionProfile, UserRole } from "@/lib/types";

function parseRole(role: unknown): UserRole | null {
  if (role === "student" || role === "parent") {
    return role;
  }

  return null;
}

export async function getSessionProfile(): Promise<SessionProfile | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    return null;
  }

  const role = parseRole(data.user.user_metadata?.role);
  const appUserIdRaw = data.user.user_metadata?.app_user_id;
  const appUserId = Number(appUserIdRaw);

  if (!role || !Number.isFinite(appUserId)) {
    return null;
  }

  return {
    authUserId: data.user.id,
    appUserId,
    role,
    email: data.user.email ?? null,
  };
}