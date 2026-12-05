import type { NextFunction, Request, Response } from "express";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAuthConfig } from "@agency/shared/config/supabase";
import { authMode, DEMO_HEADER, demoMembers, type Member } from "@agency/shared/lib/auth/members";
import { can, type Permission } from "@agency/shared/lib/auth/permissions";
import { ForbiddenError, UnauthenticatedError } from "@agency/shared/lib/errors";
import type { Database } from "@agency/shared/types/database";
import { currentAuth, requestContext, type RequestAuth } from "@/lib/auth/request-context";

function bearer(req: Request): string | null {
  const match = /^Bearer\s+(.+)$/i.exec(req.headers.authorization ?? "");
  return match?.[1]?.trim() || null;
}

/**
 * Resolve the caller. With Supabase, the access token is verified and a
 * client is created that sends it on every query, so Postgres RLS applies
 * exactly as it does for the signed-in user. In development without
 * Supabase, the web app passes the chosen demo identity in a header.
 */
async function resolve(req: Request): Promise<RequestAuth> {
  const mode = authMode();
  if (mode === "demo") {
    const id = req.headers[DEMO_HEADER];
    return { member: demoMembers.find((m) => m.id === id) ?? null, client: null };
  }
  const config = getSupabaseAuthConfig();
  const token = bearer(req);
  if (!config || !token) return { member: null, client: null };
  const client = createClient<Database>(config.url, config.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data: claims, error } = await client.auth.getClaims(token);
  const userId = claims?.claims?.sub;
  if (error || !userId) return { member: null, client: null };
  const { data: profile } = await client
    .from("profiles")
    .select("id, email, full_name, role, is_active")
    .eq("id", userId)
    .maybeSingle();
  if (!profile || !profile.is_active || !profile.role) return { member: null, client: null };
  const member: Member = { id: profile.id, email: profile.email, fullName: profile.full_name ?? profile.email, role: profile.role };
  return { member, client: client as unknown as SupabaseClient };
}

/** Express middleware: identifies the caller for the rest of the request. */
export async function authenticate(req: Request, _res: Response, next: NextFunction) {
  try {
    const auth = await resolve(req);
    requestContext.run(auth, () => next());
  } catch (error) {
    next(error);
  }
}

/** Throw unless the caller is an active team member with this permission. */
export function assertMember(permission: Permission): Member {
  const { member } = currentAuth();
  if (!member) throw new UnauthenticatedError();
  if (!can(member.role, permission)) throw new ForbiddenError(permission);
  return member;
}
