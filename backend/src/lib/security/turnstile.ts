/**
 * Cloudflare Turnstile verification for public forms.
 * https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
 *
 * Modes (see `turnstileMode`):
 * - "enforce"       TURNSTILE_SECRET_KEY is set. Every protected submission must
 *                   carry a token that Cloudflare Siteverify accepts, for an
 *                   allowed hostname and the expected action. Network failures
 *                   and timeouts reject the submission (fail closed).
 * - "misconfigured" TURNSTILE_REQUIRED=true but no secret. Submissions are
 *                   rejected: protection was promised and is not available.
 * - "monitor"       Production without a secret and without TURNSTILE_REQUIRED.
 *                   Submissions are accepted (honeypot, timing and rate limits
 *                   still apply) and a warning is logged. This is the rollout
 *                   state before keys are installed; it is never silent.
 * - "off"           Development/test without a secret.
 *
 * Tokens and secrets are never logged.
 */

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const VERIFY_TIMEOUT_MS = 8000;
/** Turnstile tokens are at most 2048 characters. */
const MAX_TOKEN_LENGTH = 2048;

export type TurnstileMode = "enforce" | "monitor" | "misconfigured" | "off";

export type TurnstileFailure = "missing_token" | "invalid_token" | "hostname_mismatch" | "action_mismatch" | "unavailable" | "not_configured";

export type TurnstileResult = { success: true; mode: TurnstileMode } | { success: false; mode: TurnstileMode; reason: TurnstileFailure };

const isTrue = (value: string | undefined) => value?.trim().toLowerCase() === "true";

export function turnstileMode(): TurnstileMode {
  if (process.env.TURNSTILE_SECRET_KEY?.trim()) return "enforce";
  if (isTrue(process.env.TURNSTILE_REQUIRED)) return "misconfigured";
  return process.env.NODE_ENV === "production" ? "monitor" : "off";
}

/**
 * Hostnames a token may have been issued for. Explicit list wins; in
 * production it defaults to the site's hostname (and its www/apex twin).
 * Empty means "do not check" (development, Cloudflare test keys).
 */
export function allowedHostnames(): string[] {
  const explicit = (process.env.TURNSTILE_ALLOWED_HOSTNAMES ?? "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  if (explicit.length > 0) return explicit;
  if (process.env.NODE_ENV !== "production") return [];
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (!site) return [];
  try {
    const host = new URL(site).hostname.toLowerCase();
    const twin = host.startsWith("www.") ? host.slice(4) : `www.${host}`;
    return host === "localhost" ? [] : [host, twin];
  } catch {
    return [];
  }
}

let lastMonitorWarning = 0;
function warnNotEnforced(action: string) {
  const now = Date.now();
  // Loud but bounded: at most one line every 10 minutes.
  if (now - lastMonitorWarning < 10 * 60_000) return;
  lastMonitorWarning = now;
  console.warn(
    `[turnstile] NOT ENFORCED in production: TURNSTILE_SECRET_KEY is not set (form: ${action}). ` +
      "Submissions rely on honeypot, timing and rate limits only. Set the Turnstile keys, then TURNSTILE_REQUIRED=true.",
  );
}

interface SiteverifyResponse {
  success?: boolean;
  hostname?: string;
  action?: string;
  "error-codes"?: string[];
}

export async function verifyTurnstile(
  token: string | undefined,
  ip: string,
  opts: { action?: string } = {},
): Promise<TurnstileResult> {
  const mode = turnstileMode();
  if (mode === "off") return { success: true, mode };
  if (mode === "monitor") {
    warnNotEnforced(opts.action ?? "form");
    return { success: true, mode };
  }
  if (mode === "misconfigured") {
    console.error("[turnstile] TURNSTILE_REQUIRED=true but TURNSTILE_SECRET_KEY is not set; rejecting submission.");
    return { success: false, mode, reason: "not_configured" };
  }

  if (!token || typeof token !== "string") return { success: false, mode, reason: "missing_token" };
  if (token.length > MAX_TOKEN_LENGTH) return { success: false, mode, reason: "invalid_token" };

  let json: SiteverifyResponse;
  try {
    const body = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!.trim(), response: token });
    if (ip && ip !== "unknown") body.set("remoteip", ip);
    const res = await fetch(SITEVERIFY_URL, { method: "POST", body, signal: AbortSignal.timeout(VERIFY_TIMEOUT_MS) });
    if (!res.ok) {
      console.error(`[turnstile] siteverify returned HTTP ${res.status}; rejecting submission.`);
      return { success: false, mode, reason: "unavailable" };
    }
    json = (await res.json()) as SiteverifyResponse;
  } catch (error) {
    const kind = error instanceof Error ? error.name : "error";
    console.error(`[turnstile] siteverify request failed (${kind}); rejecting submission.`);
    return { success: false, mode, reason: "unavailable" };
  }

  if (json.success !== true) {
    // Error codes such as "timeout-or-duplicate" (expired or reused token) are safe to log.
    console.warn("[turnstile] token rejected", { errorCodes: json["error-codes"] ?? [] });
    return { success: false, mode, reason: "invalid_token" };
  }

  const hosts = allowedHostnames();
  if (hosts.length > 0 && !hosts.includes((json.hostname ?? "").toLowerCase())) {
    console.warn("[turnstile] token issued for an unexpected hostname", { hostname: json.hostname ?? null });
    return { success: false, mode, reason: "hostname_mismatch" };
  }

  if (opts.action && json.action && json.action !== opts.action) {
    console.warn("[turnstile] token issued for a different action", { expected: opts.action, got: json.action });
    return { success: false, mode, reason: "action_mismatch" };
  }

  return { success: true, mode };
}

/**
 * Cheap bot heuristics. `elapsedMs` is reported by the browser, so it is only a
 * hint that catches naive scripts; Turnstile and rate limits are the real guards.
 */
export function looksAutomated(input: { company_website?: string; elapsedMs?: number }): boolean {
  if (input.company_website && input.company_website.length > 0) return true;
  if (typeof input.elapsedMs === "number" && input.elapsedMs < 2500) return true;
  return false;
}
