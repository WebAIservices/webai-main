import { getSupabaseAuthConfig } from "./supabase";

/**
 * Feature flags derived from configuration. Integrations switch on when
 * their credentials exist; nothing pretends to work when it is not set up.
 */

function has(...names: string[]): boolean {
  return names.every((name) => {
    const value = process.env[name];
    return typeof value === "string" && value.trim().length > 0;
  });
}

const isProduction = process.env.NODE_ENV === "production";

export const features = {
  /** Sanity content. When false the site renders the typed local content in src/content. */
  sanity: has("NEXT_PUBLIC_SANITY_PROJECT_ID", "NEXT_PUBLIC_SANITY_DATASET"),
  /** Supabase persistence + auth for forms and the CRM. */
  get supabase() {
    return Boolean(getSupabaseAuthConfig());
  },
  supabaseAdmin: has("NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY"),
  email: has("RESEND_API_KEY", "EMAIL_FROM"),
  /** Turnstile widget on public forms (web). The API verifies tokens when TURNSTILE_SECRET_KEY is set. */
  turnstile: has("NEXT_PUBLIC_TURNSTILE_SITE_KEY"),
  analytics: has("NEXT_PUBLIC_GA_MEASUREMENT_ID"),
  sentry: has("NEXT_PUBLIC_SENTRY_DSN"),
  /**
   * Testimonials stay hidden until real, approved quotes exist. The section
   * also hides itself when the CMS returns no approved testimonials.
   */
  testimonials: process.env.NEXT_PUBLIC_FEATURE_TESTIMONIALS === "true",
  newsletter: process.env.NEXT_PUBLIC_FEATURE_NEWSLETTER !== "false",
  /**
   * Development-only fallbacks (local enquiry store, CRM demo mode). They can
   * never activate in a production build, whatever the environment says.
   */
  devFallbacks: !isProduction,
} as const;

export const isProductionBuild = isProduction;
