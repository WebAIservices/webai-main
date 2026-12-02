import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@agency/shared/types/database";

let cached: SupabaseClient<Database> | null = null;

/**
 * Secret-key client. Bypasses RLS, so it is only used by trusted server code
 * after validation (public form handlers, invitations). `server-only` makes
 * any accidental import from a client component a build error.
 */
export function getAdminClient(): SupabaseClient<Database> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase admin client is not configured (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SECRET_KEY).");
  if (!cached) {
    cached = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }
  return cached;
}
