"use server";

import type { ActionResult } from "@agency/shared/features/crm/action-result";
import { callApi, formObject, seg } from "@/lib/api/actions";

export async function inviteMemberAction(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  return callApi("POST", "/v1/team/invitations", formObject(fd), ["/dashboard/settings"]);
}

export async function revokeInvitationAction(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  return callApi("DELETE", `/v1/team/invitations/${seg(fd.get("id"))}`, undefined, ["/dashboard/settings"]);
}

export async function updateMemberAction(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  const { id, ...rest } = formObject(fd);
  return callApi("PATCH", `/v1/team/members/${seg(id)}`, rest, ["/dashboard/settings"]);
}
