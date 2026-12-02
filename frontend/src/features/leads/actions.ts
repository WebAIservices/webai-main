"use server";

import { revalidatePath } from "next/cache";
import type { ImportResult } from "@agency/shared/api/dto";
import { success, type ActionResult } from "@agency/shared/features/crm/action-result";
import type { FollowUpRow } from "@agency/shared/types/database";
import { callApi, formObject, seg, toActionResult } from "@/lib/api/actions";
import { apiFetch } from "@/lib/api/server";

export async function createLeadAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  return callApi("POST", "/v1/leads", formObject(formData), ["/dashboard/leads", "/dashboard"]);
}

export async function updateLeadAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { id, ...rest } = formObject(formData);
  return callApi("PATCH", `/v1/leads/${seg(id)}`, rest, ["/dashboard/leads", `/dashboard/leads/${id}`, "/dashboard"]);
}

export async function addNoteAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { leadId, ...rest } = formObject(formData);
  return callApi("POST", `/v1/leads/${seg(leadId)}/notes`, rest, [`/dashboard/leads/${leadId}`]);
}

export async function createFollowUpAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  return callApi<{ followUp: FollowUpRow }>("POST", "/v1/follow-ups", formObject(formData), ({ followUp }) => [
    "/dashboard/follow-ups",
    "/dashboard",
    followUp.lead_id ? `/dashboard/leads/${followUp.lead_id}` : null,
  ]);
}

export async function setFollowUpStatusAction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  return callApi<{ followUp: FollowUpRow }>(
    "PATCH",
    `/v1/follow-ups/${seg(formData.get("id"))}`,
    { status: formData.get("status") },
    ({ followUp }) => ["/dashboard/follow-ups", "/dashboard", followUp.lead_id ? `/dashboard/leads/${followUp.lead_id}` : null],
  );
}

const MAX_CSV_BYTES = 2 * 1024 * 1024;

export async function importLeadsAction(
  _prev: ActionResult & { summary?: string },
  formData: FormData,
): Promise<ActionResult & { summary?: string }> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choose a CSV file." };
  if (file.size > MAX_CSV_BYTES) return { ok: false, error: "The file is larger than 2 MB." };
  if (!/\.csv$/i.test(file.name) && file.type !== "text/csv") return { ok: false, error: "Only .csv files are accepted." };
  try {
    const result = await apiFetch<ImportResult>("/v1/leads/import", { method: "POST", body: { csv: await file.text() } });
    revalidatePath("/dashboard/leads");
    const summary = `${result.imported} imported${result.errors.length ? `, ${result.errors.length} skipped` : ""}.`;
    return result.imported > 0
      ? { ...success(), summary: [summary, ...result.errors.slice(0, 5)].join(" ") }
      : { ok: false, error: [summary, ...result.errors.slice(0, 5)].join(" ") };
  } catch (error) {
    return toActionResult(error);
  }
}
