"use server";

import type { ActionResult } from "@agency/shared/features/crm/action-result";
import { callApi, formObject, seg } from "@/lib/api/actions";

export async function createPaymentAction(_p: ActionResult, fd: FormData): Promise<ActionResult> {
  return callApi("POST", "/v1/payments", formObject(fd), ["/dashboard/payments", "/dashboard"]);
}

export async function setPaymentStatusAction(_p: ActionResult, fd: FormData): Promise<ActionResult> {
  return callApi("PATCH", `/v1/payments/${seg(fd.get("id"))}`, { status: fd.get("status") }, ["/dashboard/payments", "/dashboard"]);
}
