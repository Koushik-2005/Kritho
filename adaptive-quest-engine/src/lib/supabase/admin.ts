import { createClient } from "@supabase/supabase-js";

import { assertServerEnv, env } from "@/lib/env";
import type { LooseDatabase } from "@/lib/supabase/types";

let supabaseAdminClient: ReturnType<typeof createClient<LooseDatabase>> | null = null;

export function getSupabaseAdminClient() {
  assertServerEnv();

  if (!supabaseAdminClient) {
    supabaseAdminClient = createClient<LooseDatabase>(
      env.supabaseUrl,
      env.supabaseServiceRoleKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      },
    );
  }

  return supabaseAdminClient;
}