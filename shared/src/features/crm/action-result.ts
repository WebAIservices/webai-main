import { ZodError } from "zod";
import { DataAccessError, ForbiddenError, UnauthenticatedError } from "@agency/shared/lib/errors";

export interface ActionResult {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  /** Changes on every success so client forms can react (close dialogs, reset). */
  nonce?: number;
}

export const initialActionResult: ActionResult = { ok: false };

/** Convert thrown errors into safe, user-facing results. */
export function toActionError(error: unknown): ActionResult {
  if (error instanceof ZodError) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of error.issues) fieldErrors[issue.path.join(".")] ??= issue.message;
    return { ok: false, error: "Please check the highlighted fields.", fieldErrors };
  }
  if (error instanceof UnauthenticatedError) return { ok: false, error: "Your session has expired. Please sign in again." };
  if (error instanceof ForbiddenError) return { ok: false, error: "You do not have permission to do that." };
  if (error instanceof DataAccessError) {
    console.error("[crm] data access", error.message);
    return { ok: false, error: "The change could not be saved. You may not have access to this record." };
  }
  console.error("[crm] action failed", error);
  return { ok: false, error: "Something went wrong. Please try again." };
}

export const success = (): ActionResult => ({ ok: true, nonce: Date.now() });
