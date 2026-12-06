/**
 * Startup report on the server environment.
 *
 * Never stops the process: optional integrations (Supabase, Resend, Turnstile,
 * Sentry, Sanity) switch themselves off when unset, and a hard failure here
 * would take the whole single-process site down for a missing optional key.
 * Instead every problem is logged once, at startup, by name only. Values are
 * never printed.
 *
 * - error:   set but unusable (malformed URL, out-of-range number), or a
 *            production security setting that is missing.
 * - warning: an optional integration is off, or half-configured.
 */

export interface EnvIssue {
  level: "error" | "warning";
  name: string;
  message: string;
}

type Env = Partial<Record<string, string | undefined>>;

const filled = (env: Env, name: string) => (env[name]?.trim().length ?? 0) > 0;

function isUrl(value: string, protocols = ["http:", "https:"]) {
  try {
    return protocols.includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

export function checkEnvironment(env: Env = process.env): EnvIssue[] {
  const issues: EnvIssue[] = [];
  const production = env.NODE_ENV === "production";
  const error = (name: string, message: string) => issues.push({ level: "error", name, message });
  const warn = (name: string, message: string) => issues.push({ level: "warning", name, message });

  // --- Values that must be well-formed when set ---------------------------------
  for (const name of ["NEXT_PUBLIC_SITE_URL", "NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SENTRY_DSN"]) {
    if (filled(env, name) && !isUrl(env[name]!.trim())) error(name, "is not a valid http(s) URL");
  }
  for (const origin of (env.WEB_ORIGIN ?? "").split(",").map((o) => o.trim()).filter(Boolean)) {
    if (!isUrl(origin)) error("WEB_ORIGIN", "contains an entry that is not a valid http(s) origin");
  }
  if (filled(env, "PORT")) {
    const port = Number(env.PORT);
    if (!Number.isInteger(port) || port < 1 || port > 65535) error("PORT", "must be an integer between 1 and 65535");
  }
  if (filled(env, "TRUST_PROXY_HOPS")) {
    const hops = Number(env.TRUST_PROXY_HOPS);
    if (!Number.isInteger(hops) || hops < 0 || hops > 10) error("TRUST_PROXY_HOPS", "must be an integer from 0 to 10 (falling back to 1)");
  }
  if (filled(env, "SENTRY_TRACES_SAMPLE_RATE")) {
    const rate = Number(env.SENTRY_TRACES_SAMPLE_RATE);
    if (!Number.isFinite(rate) || rate < 0 || rate > 1) error("SENTRY_TRACES_SAMPLE_RATE", "must be a number from 0 to 1 (falling back to 0)");
  }
  if (filled(env, "TURNSTILE_REQUIRED") && !["true", "false"].includes(env.TURNSTILE_REQUIRED!.trim().toLowerCase())) {
    error("TURNSTILE_REQUIRED", 'must be "true" or "false"');
  }

  if (!production) return issues;

  // --- Production security settings ---------------------------------------------
  if (!filled(env, "INTERNAL_API_KEY")) {
    error("INTERNAL_API_KEY", "is not set: /internal/* refuses calls, so sign-in and password-reset rate limits are not applied");
  }
  if (!filled(env, "IP_HASH_SALT")) error("IP_HASH_SALT", "is not set: visitor IPs are hashed with a public development salt");

  // --- Integrations: off is allowed, half-configured is not ----------------------
  const hasSupabaseUrl = filled(env, "NEXT_PUBLIC_SUPABASE_URL");
  if (!hasSupabaseUrl || !filled(env, "SUPABASE_SECRET_KEY")) {
    warn("SUPABASE_SECRET_KEY", "Supabase is not fully configured: public forms cannot be stored and return 503");
  }
  if (hasSupabaseUrl && !filled(env, "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY")) {
    warn("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "is not set: CRM sign-in is unavailable");
  }
  if (filled(env, "RESEND_API_KEY") !== filled(env, "EMAIL_FROM")) {
    warn(filled(env, "RESEND_API_KEY") ? "EMAIL_FROM" : "RESEND_API_KEY", "email needs both RESEND_API_KEY and EMAIL_FROM; email is off");
  } else if (!filled(env, "RESEND_API_KEY")) {
    warn("RESEND_API_KEY", "email is off: enquiries are stored but no confirmation or notification is sent");
  }
  if (!filled(env, "TURNSTILE_SECRET_KEY")) {
    warn("TURNSTILE_SECRET_KEY", "Turnstile is not enforced (monitor mode); see docs/DEPLOYMENT_GUIDE.md");
  }
  if (!filled(env, "NEXT_PUBLIC_SENTRY_DSN")) warn("SENTRY_DSN", "error monitoring is off");

  return issues;
}

let reported = false;

/** Logs the report once per process. */
export function reportEnvironment(env: Env = process.env) {
  if (reported) return;
  reported = true;
  for (const issue of checkEnvironment(env)) {
    const line = `[env] ${issue.name} ${issue.message}`;
    if (issue.level === "error") console.error(line);
    else console.warn(line);
  }
}
