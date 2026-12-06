import { features } from "@agency/shared/config/features";
import { getAdminClient } from "@/lib/supabase/admin";

/**
 * Fixed-window rate limiting backed by Postgres (`hit_rate_limit`), so limits
 * hold across serverless instances without adding Redis. Without Supabase
 * (local development) an in-memory window is used instead.
 */

const memory = new Map<string, { count: number; resetAt: number }>();

const MEMORY_MAX_KEYS = 10_000;

function memoryHit(key: string, windowSeconds: number, max: number): { allowed: boolean; retryAfter: number } {
  const now = Date.now();
  let entry = memory.get(key);
  if (!entry || entry.resetAt <= now) {
    // Bound memory: drop expired windows before adding a key.
    if (memory.size >= MEMORY_MAX_KEYS) for (const [k, v] of memory) if (v.resetAt <= now) memory.delete(k);
    entry = { count: 0, resetAt: now + windowSeconds * 1000 };
    memory.set(key, entry);
  }
  entry.count += 1;
  return { allowed: entry.count <= max, retryAfter: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)) };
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
  return memoryHit(key, opts.windowSeconds, opts.max);
}
