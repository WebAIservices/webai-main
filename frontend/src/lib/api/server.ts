import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { authMode, DEMO_COOKIE, DEMO_HEADER } from "@agency/shared/lib/auth/members";
import type { ApiEnvelope, ApiErrorBody } from "@agency/shared/api/dto";
import { getServerClient } from "@/lib/supabase/server";

/**
 * Server-side client for the backend API (backend). Runs only in Server
 * Components, Server Actions and Route Handlers: it forwards the signed-in
 * user's Supabase access token (or, in development demo mode, the chosen demo
 * identity) so the API can apply permissions and RLS for that user.
 */

export const API_URL = (process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");

/** Error returned by the API, carrying its envelope so callers can show safe messages. */
export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    readonly body: ApiErrorBody,
  ) {
    super(body.message);
  }
}

async function authHeaders(): Promise<Record<string, string>> {
  const mode = authMode();
  if (mode === "demo") {
    const id = (await cookies()).get(DEMO_COOKIE)?.value;
    return id ? { [DEMO_HEADER]: id } : {};
  }
  if (mode === "supabase") {
    const supabase = await getServerClient();
    // getUser() revalidates the session with Supabase Auth before the token is forwarded.
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) return {};
    const { data } = await supabase.auth.getSession();
    return data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {};
  }
  return {};
}

type Query = Record<string, string | number | boolean | null | undefined>;

function buildUrl(path: string, query?: Query) {
  const url = new URL(API_URL + path);
  for (const [k, v] of Object.entries(query ?? {})) if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
  return url;
}

/** Raw response (for non-JSON endpoints such as CSV export). */
export async function apiRaw(path: string, init: { method?: string; query?: Query; body?: unknown } = {}): Promise<Response> {
  // The API listener is available at request time, after Next.js prerendering.
  await connection();
  const headers: Record<string, string> = { Accept: "application/json", ...(await authHeaders()) };
  if (init.body !== undefined) headers["Content-Type"] = "application/json";
  try {
    return await fetch(buildUrl(path, init.query), {
      method: init.method ?? "GET",
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    console.error("[api] unreachable", path, error);
    throw new ApiRequestError(503, { code: "api_unreachable", message: "The server could not be reached. Please try again." });
  }
}

/** JSON request; returns `data` or throws ApiRequestError with the API's safe message. */
export async function apiFetch<T>(path: string, init: { method?: string; query?: Query; body?: unknown } = {}): Promise<T> {
  const res = await apiRaw(path, init);
  const json = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;
  if (!json || typeof json !== "object" || !("ok" in json)) {
    throw new ApiRequestError(res.status || 502, { code: "bad_response", message: "Unexpected response from the server." });
  }
  if (!json.ok) throw new ApiRequestError(res.status, json.error);
  return json.data;
}

export type RateLimitBucket = "login" | "reset" | "login-account" | "reset-account";

/**
 * Rate limit for the sign-in and password-reset forms (server-to-server call
 * to the API's internal endpoint). `subject` is the client IP, or the
 * normalised email for `*-account` buckets; the API stores only a salted hash.
 *
 * Fails open with a log line if the API is unreachable or refuses the call
 * (for example INTERNAL_API_KEY missing), so an outage of the limiter never
 * locks the team out of the CRM. Supabase Auth applies its own limits too.
 */
export async function apiRateLimit(
  bucket: RateLimitBucket,
  subject: string,
  opts: { windowSeconds: number; max: number },
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  try {
    const res = await fetch(`${API_URL}/internal/rate-limit`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Internal-Key": process.env.INTERNAL_API_KEY ?? "" },
      body: JSON.stringify({ bucket, ip: subject, ...opts }),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    const json = (await res.json()) as ApiEnvelope<{ allowed: boolean; retryAfter?: number }>;
    if (json.ok) {
      const retryAfter = typeof json.data.retryAfter === "number" ? json.data.retryAfter : opts.windowSeconds;
      return { allowed: json.data.allowed, retryAfterSeconds: json.data.allowed ? 0 : retryAfter };
    }
    console.error("[rate-limit] API refused; allowing request", { bucket, code: json.error.code });
  } catch (error) {
    console.error("[rate-limit] API unreachable; allowing request", { bucket, error: error instanceof Error ? error.name : "error" });
  }
  return { allowed: true, retryAfterSeconds: 0 };
}
