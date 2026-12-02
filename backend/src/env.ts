/**
 * Loads backend/.env(.local) and maps the backend's own variable names onto
 * the names the shared config reads. NEXT_PUBLIC_* is a frontend naming
 * convention; nothing in the API is ever exposed to a browser bundle.
 */
import { existsSync } from "node:fs";
import path from "node:path";

for (const file of [".env.local", ".env"]) {
  const full = path.join(process.cwd(), file);
  if (existsSync(full)) process.loadEnvFile(full);
}

const aliases: [string, string][] = [
  ["SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL"],
  ["SUPABASE_PUBLISHABLE_KEY", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"],
  ["SANITY_PROJECT_ID", "NEXT_PUBLIC_SANITY_PROJECT_ID"],
  ["SANITY_DATASET", "NEXT_PUBLIC_SANITY_DATASET"],
  ["SANITY_API_VERSION", "NEXT_PUBLIC_SANITY_API_VERSION"],
  ["SITE_URL", "NEXT_PUBLIC_SITE_URL"],
  ["SENTRY_DSN", "NEXT_PUBLIC_SENTRY_DSN"],
];
for (const [own, shared] of aliases) {
  if (!process.env[shared] && process.env[own]) process.env[shared] = process.env[own];
}

export const env = {
  port: Number(process.env.PORT ?? 4000),
  webOrigins: (process.env.WEB_ORIGIN ?? "http://localhost:3000")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
  isProduction: process.env.NODE_ENV === "production",
};
