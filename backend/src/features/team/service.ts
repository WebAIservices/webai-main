import { BusinessRuleError } from "@/lib/api/errors";
import { absoluteUrl } from "@agency/shared/config/site";
import type { Crm } from "@/features/crm/context";
import { inviteSchema, memberUpdateSchema } from "@agency/shared/features/team/schemas";
import { getAdminClient } from "@/lib/supabase/admin";

export async function listMembers(crm: Crm) {
  return crm.db.profiles.list({ order: { column: "created_at", ascending: true } });
}

export async function listInvitations(crm: Crm) {
  return crm.db.invitations.list({ order: { column: "created_at" }, limit: 100 });
}

export async function listAudit(crm: Crm) {
  return crm.db.audit.list({ order: { column: "created_at" }, limit: 50 });
}

/**
 * Records the invitation (the auth.users trigger assigns the role from it),
 * then — with Supabase — sends the invite email via the Auth admin API.
 */
export async function inviteMember(crm: Crm, input: unknown): Promise<{ emailed: boolean }> {
  const d = inviteSchema.parse(input);
  const pending = await crm.db.invitations.list({ where: { email: d.email } });
  if (pending.some((i) => !i.accepted_at && !i.revoked_at)) throw new BusinessRuleError("An invitation is already pending for this email.");
  await crm.db.invitations.insert({
    email: d.email,
    full_name: d.full_name,
    role: d.role,
    invited_by: crm.member.id,
    expires_at: new Date(Date.now() + 14 * 86_400_000).toISOString(),
  });
  if (crm.mode !== "supabase") return { emailed: false };
  const { error } = await getAdminClient().auth.admin.inviteUserByEmail(d.email, {
    redirectTo: absoluteUrl("/auth/confirm?next=/auth/set-password"),
    data: { full_name: d.full_name },
  });
  if (error) throw new BusinessRuleError(`Invitation saved, but the email could not be sent: ${error.message}`);
  return { emailed: true };
}

export async function revokeInvitation(crm: Crm, id: string) {
  await crm.db.invitations.update(id, { revoked_at: new Date().toISOString() });
}

export async function updateMember(crm: Crm, input: unknown) {
  const d = memberUpdateSchema.parse(input);
  if (d.id === crm.member.id && (d.role !== undefined || d.is_active === false)) {
    throw new BusinessRuleError("You cannot change your own role or deactivate yourself.");
  }
  const patch: { role?: typeof d.role; is_active?: boolean } = {};
  if (d.role) patch.role = d.role;
  if (d.is_active !== undefined) patch.is_active = d.is_active;
  return crm.db.profiles.update(d.id, patch);
}
