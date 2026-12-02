import "server-only";
import { redirect } from "next/navigation";
import { authMode, DEMO_COOKIE, demoMembers, type AuthMode, type Member } from "@agency/shared/lib/auth/members";
import { can, type Permission } from "@agency/shared/lib/auth/permissions";
import { apiFetch, ApiRequestError } from "@/lib/api/server";

export { authMode, DEMO_COOKIE, demoMembers };
export type { AuthMode, Member };

/**
 * The signed-in team member, as resolved by the backend API (which verifies
 * the Supabase token and reads the profile under RLS). Null when signed out
 * or not an active team member.
 */
export async function getCurrentMember(): Promise<Member | null> {
  if (authMode() === "unconfigured") return null;
  try {
    return (await apiFetch<{ member: Member }>("/v1/me")).member;
  } catch (error) {
    if (error instanceof ApiRequestError && (error.status === 401 || error.status === 403)) return null;
    throw error;
  }
}

/** For pages: redirect to sign-in when there is no active team member. */
export async function requireMember(permission: Permission = "dashboard:view"): Promise<Member> {
  const member = await getCurrentMember();
  if (!member) redirect("/login");
  if (!can(member.role, permission)) redirect("/dashboard?denied=1");
  return member;
}
