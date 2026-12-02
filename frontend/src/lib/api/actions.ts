import "server-only";
import { revalidatePath } from "next/cache";
import { success, type ActionResult } from "@agency/shared/features/crm/action-result";
import { apiFetch, ApiRequestError } from "@/lib/api/server";

/**
 * Glue for dashboard Server Actions: send the form to the backend API, then
 * refresh the affected pages. Business logic lives in backend; this only
 * converts the API's error envelope into the ActionResult the forms expect.
 */

/** String fields of a form (files are handled separately). */
export const formObject = (formData: FormData) =>
  Object.fromEntries([...formData.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;

export function toActionResult(error: unknown): ActionResult {
  if (error instanceof ApiRequestError) {
    if (error.status === 401) return { ok: false, error: "Your session has expired. Please sign in again." };
    return { ok: false, error: error.body.message, ...(error.body.fields ? { fieldErrors: error.body.fields } : {}) };
  }
  console.error("[action] failed", error);
  return { ok: false, error: "Something went wrong. Please try again." };
}

export async function callApi<T = unknown>(
  method: "POST" | "PATCH" | "DELETE",
  path: string,
  body: unknown,
  revalidate: (string | null | undefined)[] | ((data: T) => (string | null | undefined)[]),
): Promise<ActionResult> {
  try {
    const data = await apiFetch<T>(path, { method, body: method === "DELETE" ? undefined : body });
    const paths = typeof revalidate === "function" ? revalidate(data) : revalidate;
    for (const p of paths) if (p) revalidatePath(p);
    return success();
  } catch (error) {
    return toActionResult(error);
  }
}

/** Path segment from untrusted form input (the API validates the id itself). */
export const seg = (value: FormDataEntryValue | null | undefined) => encodeURIComponent(typeof value === "string" ? value : "");
