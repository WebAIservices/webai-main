export interface SupabaseAuthConfig {
  url: string;
  publishableKey: string;
}

/** Server-side configuration. Reading through the environment object avoids Next.js build-time inlining. */
export function getSupabaseAuthConfig(env: Readonly<Record<string, string | undefined>> = process.env): SupabaseAuthConfig | null {
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim() || env.SUPABASE_URL?.trim();
  const publishableKey = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() || env.SUPABASE_PUBLISHABLE_KEY?.trim();
  return url && publishableKey ? { url, publishableKey } : null;
}
