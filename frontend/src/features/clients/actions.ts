"use server";

import type { ActionResult } from "@agency/shared/features/crm/action-result";
import { callApi, formObject, seg } from "@/lib/api/actions";

export async function createClientAction(_p: ActionResult, fd: FormData): Promise<ActionResult> {
  return callApi("POST", "/v1/clients", formObject(fd), ["/dashboard/clients"]);
}

export async function updateClientAction(_p: ActionResult, fd: FormData): Promise<ActionResult> {
  const { id, ...rest } = formObject(fd);
  return callApi("PATCH", `/v1/clients/${seg(id)}`, rest, ["/dashboard/clients", `/dashboard/clients/${id}`]);
}
