import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseAuthConfig } from "@agency/shared/config/supabase";
import type { Database } from "@agency/shared/types/database";

/**
 * Per-request client acting as the signed-in user. Every query runs through
 * Postgres Row Level Security with that user's identity.
 */
export async function getServerClient(config = getSupabaseAuthConfig()) {
  if (!config) throw new Error("Supabase authentication is not configured.");
  const cookieStore = await cookies();
  return createServerClient<Database>(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) cookieStore.set(name, value, options);
        } catch {
          // Called from a Server Component: cookies are refreshed by proxy.ts instead.
        }
      },
    },
  });
}
