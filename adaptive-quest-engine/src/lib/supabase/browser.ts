"use client";

import { createBrowserClient } from "@supabase/ssr";

import { env } from "@/lib/env";
import type { LooseDatabase } from "@/lib/supabase/types";

let browserClient: ReturnType<typeof createBrowserClient<LooseDatabase>> | null = null;

export function createSupabaseBrowserClient() {
  if (!browserClient) {
    browserClient = createBrowserClient<LooseDatabase>(
      env.supabaseUrl,
      env.supabaseAnonKey,
    );
  }

  return browserClient;
}