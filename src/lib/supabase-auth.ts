import { createClient } from "@supabase/supabase-js";

import { env, hasSupabaseAuthEnv } from "@/lib/env";

export function getSupabaseAuthClient() {
  if (!hasSupabaseAuthEnv()) return null;
  return createClient(env.supabaseUrl, env.supabaseAnonKey, {
    auth: { persistSession: false },
  });
}
