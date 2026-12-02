"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@agency/shared/types/database";

export function getBrowserClient() {
  return createBrowserClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
}
