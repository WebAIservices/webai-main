"use server";

import type { ActionResult } from "@agency/shared/features/crm/action-result";
import type { MeetingRow } from "@agency/shared/types/database";
import { callApi, formObject, seg } from "@/lib/api/actions";

export async function createMeetingAction(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  return callApi<{ meeting: MeetingRow }>("POST", "/v1/meetings", formObject(fd), ({ meeting }) => [
    "/dashboard/meetings",
    "/dashboard",
    meeting.lead_id ? `/dashboard/leads/${meeting.lead_id}` : null,
  ]);
}

export async function setMeetingStatusAction(_prev: ActionResult, fd: FormData): Promise<ActionResult> {
  return callApi("PATCH", `/v1/meetings/${seg(fd.get("id"))}`, { status: fd.get("status") }, ["/dashboard/meetings"]);
}
