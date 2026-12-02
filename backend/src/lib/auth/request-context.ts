import { AsyncLocalStorage } from "node:async_hooks";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Member } from "@agency/shared/lib/auth/members";

/** Per-request identity, set by the auth middleware and read by getCrm(). */
export interface RequestAuth {
  member: Member | null;
  /** Supabase client acting as the caller (RLS applies). Null in demo mode. */
  client: SupabaseClient | null;
}

export const requestContext = new AsyncLocalStorage<RequestAuth>();

export function currentAuth(): RequestAuth {
  return requestContext.getStore() ?? { member: null, client: null };
}
