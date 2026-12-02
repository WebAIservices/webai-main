import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@agency/shared/types/database";
import { UnauthenticatedError } from "@agency/shared/lib/errors";
import { currentAuth } from "@/lib/auth/request-context";

/**
 * Client acting as the caller of the current request (set by the auth
 * middleware from the Bearer token). Every query runs through Postgres RLS.
 */
export async function getServerClient(): Promise<SupabaseClient<Database>> {
  const client = currentAuth().client;
  if (!client) throw new UnauthenticatedError();
  return client as unknown as SupabaseClient<Database>;
}
