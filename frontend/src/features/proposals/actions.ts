"use server";

import type { ActionResult } from "@agency/shared/features/crm/action-result";
import type { ProposalRow } from "@agency/shared/types/database";
import { callApi, formObject, seg } from "@/lib/api/actions";

export async function createProposalAction(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  return callApi<{ proposal: ProposalRow }>("POST", "/v1/proposals", formObject(fd), ({ proposal }) => [
    "/dashboard/proposals",
    "/dashboard",
    proposal.lead_id ? `/dashboard/leads/${proposal.lead_id}` : null,
  ]);
}

export async function setProposalStatusAction(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  return callApi("PATCH", `/v1/proposals/${seg(fd.get("id"))}`, { status: fd.get("status") }, ["/dashboard/proposals", "/dashboard"]);
}
