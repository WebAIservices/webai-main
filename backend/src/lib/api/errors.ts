import { ZodError } from "zod";
import { DataAccessError, ForbiddenError, UnauthenticatedError } from "@agency/shared/lib/errors";
import { errors, fail, type ApiReply } from "@/lib/api/response";
import { captureServerError } from "@/instrument";

export class NotFoundError extends Error {}

/** A rule the user ran into (e.g. "cannot remove the last admin"); the message is safe to show. */
export class BusinessRuleError extends Error {}

/** Map thrown errors to the shared API envelope. */
export function toReply(error: unknown): ApiReply {
  if (error instanceof UnauthenticatedError) return errors.unauthorized();
  if (error instanceof ForbiddenError) return errors.forbidden();
  if (error instanceof NotFoundError) return errors.notFound(error.message || "Resource");
  if (error instanceof BusinessRuleError) return fail(409, "business_rule", error.message);
  if (error instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of error.issues) fields[issue.path.join(".") || "_form"] ??= issue.message;
    return errors.validation(fields);
  }
  if (error instanceof DataAccessError) {
    console.error("[api] data access", error.message);
    return fail(403, "data_access", "The change could not be saved. You may not have access to this record.");
  }
  if (error instanceof Error && /not found/i.test(error.message)) return errors.notFound();
  console.error("[api]", error);
  captureServerError(error);
  return errors.internal();
}
