import type { Request, RequestHandler } from "express";
import { z } from "zod";
import { toReply } from "@/lib/api/errors";
import { send, type ApiReply } from "@/lib/api/response";

/** Wrap an async route: whatever it returns or throws becomes the JSON envelope. */
export function route(fn: (req: Request) => Promise<ApiReply>): RequestHandler {
  return async (req, res) => {
    try {
      send(res, await fn(req));
    } catch (error) {
      send(res, toReply(error));
    }
  };
}

export const uuid = z.string().uuid();

/** Path parameter `:id` validated as a UUID. */
export const idParam = (req: Request, name = "id") => uuid.parse(req.params[name]);

/** JSON body as a plain object (express.json has already enforced size/type). */
export function body(req: Request): Record<string, unknown> {
  return req.body && typeof req.body === "object" && !Array.isArray(req.body) ? (req.body as Record<string, unknown>) : {};
}

/** Query string as single string values (repeated keys: first wins). */
export function query(req: Request): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(req.query)) {
    const first = Array.isArray(v) ? v[0] : v;
    if (typeof first === "string") out[k] = first.slice(0, 200);
  }
  return out;
}
