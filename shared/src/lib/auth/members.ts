import { features } from "@agency/shared/config/features";
import type { AppRole } from "@agency/shared/types/database";

export interface Member {
  id: string;
  email: string;
  fullName: string;
  role: AppRole;
}

export type AuthMode = "supabase" | "demo" | "unconfigured";

/**
 * Supabase when configured. Demo mode exists only in development without
 * Supabase credentials; production builds can never enter it.
 */
export function authMode(): AuthMode {
  if (features.supabase) return "supabase";
  if (features.devFallbacks) return "demo";
  return "unconfigured";
}

/** Cookie (web) holding the chosen demo identity in development. */
export const DEMO_COOKIE = "demo_member";
/** Header the web app uses to pass the demo identity to the API in development. */
export const DEMO_HEADER = "x-demo-member";

/** Development-only demo identities, independent of the public team roster. */
export const demoMembers: Member[] = [
  { id: "00000000-0000-4000-8000-000000000001", email: "anant@demo.local", fullName: "Anant", role: "admin" },
  { id: "00000000-0000-4000-8000-000000000002", email: "utkarsh@demo.local", fullName: "Utkarsh", role: "sales" },
  { id: "00000000-0000-4000-8000-000000000003", email: "shubham@demo.local", fullName: "Shubham", role: "operations" },
];
