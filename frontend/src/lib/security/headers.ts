/**
 * Security headers applied to every response from next.config.ts.
 *
 * The CSP is static (no nonces) so marketing pages can stay statically
 * generated. That means inline scripts must be allowed ('unsafe-inline');
 * the policy instead constrains where scripts, frames and connections may
 * come from. See docs/SECURITY.md for the trade-off.
 */

const isDev = process.env.NODE_ENV !== "production";

function origin(url: string | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

export function contentSecurityPolicy({ studio }: { studio: boolean }): string {
  const supabase = origin(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const supabaseWs = supabase ? supabase.replace(/^http/, "ws") : null;
  const scheduling = origin(process.env.NEXT_PUBLIC_SCHEDULING_URL);
  const sentry = process.env.NEXT_PUBLIC_SENTRY_DSN ? "https://*.ingest.sentry.io https://*.ingest.us.sentry.io https://*.ingest.de.sentry.io" : null;

  const scriptSrc = [
    "'self'",
    "'unsafe-inline'",
    isDev || studio ? "'unsafe-eval'" : null,
    "https://challenges.cloudflare.com",
    "https://www.googletagmanager.com",
  ];

  const apiOrigin = origin(process.env.NEXT_PUBLIC_API_URL ?? (isDev ? "http://localhost:4000" : undefined));
  const connectSrc = [
    apiOrigin,
    "'self'",
    supabase,
    supabaseWs,
    "https://*.sanity.io",
    "wss://*.sanity.io",
    "https://*.apicdn.sanity.io",
    "https://challenges.cloudflare.com",
    "https://www.google-analytics.com",
    "https://*.google-analytics.com",
    "https://*.analytics.google.com",
    "https://www.googletagmanager.com",
    sentry,
    isDev ? "ws://localhost:*" : null,
  ];

  const frameSrc = [
    "'self'",
    "https://challenges.cloudflare.com",
    "https://calendly.com",
    "https://*.calendly.com",
    "https://cal.com",
    "https://app.cal.com",
    scheduling,
  ];

  const directives: Record<string, (string | null)[]> = {
    "default-src": ["'self'"],
    "script-src": scriptSrc,
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", "https://cdn.sanity.io", "https://*.sanity.io", "https://www.googletagmanager.com", "https://*.google-analytics.com", "https://lh3.googleusercontent.com", "https://avatars.githubusercontent.com"],
    "font-src": ["'self'", "data:"],
    "connect-src": connectSrc,
    "frame-src": frameSrc,
    "worker-src": ["'self'", "blob:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": studio ? ["'self'", "https://*.sanity.io", "https://www.sanity.io"] : ["'none'"],
  };

  if (!isDev) directives["upgrade-insecure-requests"] = [];

  return Object.entries(directives)
    .map(([key, values]) => [key, ...values.filter(Boolean)].join(" ").trim())
    .join("; ");
}

export function securityHeaders({ studio }: { studio: boolean }) {
  return [
    { key: "Content-Security-Policy", value: contentSecurityPolicy({ studio }) },
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: studio ? "SAMEORIGIN" : "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  ];
}
