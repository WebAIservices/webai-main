import { features } from "@agency/shared/config/features";
import { getAdminClient } from "@/lib/supabase/admin";

/**
 * Fixed-window rate limiting backed by Postgres (`hit_rate_limit`), so limits
 * hold across serverless instances without adding Redis. Without Supabase
 * (local development) an in-memory window is used instead.
 */

const memory = new Map<string, { count: number; resetAt: number }>();

function memoryHit(key: string, windowSeconds: number, max: number): boolean {
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || entry.resetAt < now) {
    memory.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return true;
  }
  entry.count += 1;
  return entry.count <= max;
}

export async function rateLimit(key: string, opts: { windowSeconds: number; max: number }): Promise<{ allowed: boolean; retryAfter: number }> {
  if (features.supabaseAdmin) {
    try {
      const admin = getAdminClient();
      const { data, error } = await admin.rpc("hit_rate_limit", {
        p_key: key,
        p_window_seconds: opts.windowSeconds,
        p_max: opts.max,
      });
      if (!error) return { allowed: data === true, retryAfter: opts.windowSeconds };
      console.error("[rate-limit] database limiter failed; falling back to memory", error.message);
    } catch (error) {
      console.error("[rate-limit] database limiter threw; falling back to memory", error);
    }
  }
  return { allowed: memoryHit(key, opts.windowSeconds, opts.max), retryAfter: opts.windowSeconds };
}
