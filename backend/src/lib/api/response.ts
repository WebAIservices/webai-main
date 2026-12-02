import type { Response } from "express";

/**
 * One response envelope for every route:
 *   200/201 { ok: true, data }
 *   4xx/5xx { ok: false, error: { code, message, fields? } }
 * Error messages are safe to show to users; internals are only logged.
 */

export interface ApiReply {
  status: number;
  body: unknown;
  headers?: Record<string, string>;
}

export function ok<T>(data: T, init?: { status?: number; headers?: Record<string, string> }): ApiReply {
  return { status: init?.status ?? 200, body: { ok: true, data }, headers: init?.headers };
}

export function fail(
  status: number,
  code: string,
  message: string,
  extra?: { fields?: Record<string, string>; headers?: Record<string, string> },
): ApiReply {
  return {
    status,
    body: { ok: false, error: { code, message, ...(extra?.fields ? { fields: extra.fields } : {}) } },
    headers: extra?.headers,
  };
}

export const errors = {
  validation: (fields: Record<string, string>) => fail(422, "validation_error", "Please check the highlighted fields.", { fields }),
  badRequest: (message = "The request could not be understood.") => fail(400, "bad_request", message),
  unauthorized: () => fail(401, "unauthorized", "Your session has expired. Please sign in again."),
  forbidden: () => fail(403, "forbidden", "You do not have permission to do that."),
  notFound: (what = "Resource") => fail(404, "not_found", `${what} not found.`),
  rateLimited: (retryAfter: number) =>
    fail(429, "rate_limited", "Too many requests. Please wait a moment and try again.", {
      headers: { "Retry-After": String(retryAfter) },
    }),
  spam: () => fail(400, "spam_check_failed", "We could not verify this submission. Please refresh the page and try again."),
  unavailable: (message = "This service is temporarily unavailable. Please email us instead.") =>
    fail(503, "service_unavailable", message),
  internal: () => fail(500, "internal_error", "Something went wrong. Please try again."),
};

export function send(res: Response, reply: ApiReply) {
  if (reply.headers) for (const [k, v] of Object.entries(reply.headers)) res.setHeader(k, v);
  res.status(reply.status).json(reply.body);
}
