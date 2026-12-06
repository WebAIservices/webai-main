import { timingSafeEqual } from "node:crypto";
import { Router, type NextFunction, type Request, type Response } from "express";
import { z } from "zod";
import { env } from "@/env";
import { body, route } from "@/lib/api/handler";
import { fail, ok, send } from "@/lib/api/response";
import { rateLimit } from "@/lib/security/rate-limit";
import { hashIp } from "@/lib/security/request";

/**
 * Server-to-server endpoints called only by the web app's server (never by a
 * browser). Protected by a shared secret, INTERNAL_API_KEY. In development
 * without a key they are open so the demo works with zero configuration.
 */
export const internalRouter = Router();

function requireInternalKey(req: Request, res: Response, next: NextFunction) {
  const expected = process.env.INTERNAL_API_KEY ?? "";
  if (!expected) {
    if (env.isProduction) return send(res, fail(503, "not_configured", "INTERNAL_API_KEY is not set."));
    return next();
  }
  const given = Buffer.from(String(req.headers["x-internal-key"] ?? ""));
  const want = Buffer.from(expected);
  if (given.length !== want.length || !timingSafeEqual(given, want)) return send(res, fail(401, "unauthorized", "Invalid internal key."));
  next();
}

internalRouter.use(requireInternalKey);

const rateLimitInput = z.object({
  /** `*-account` buckets are keyed by the normalised email address, the others by client IP. */
  bucket: z.enum(["login", "reset", "login-account", "reset-account"]),
  /** Client IP or normalised email. Only a salted hash is stored. */
  ip: z.string().min(1).max(320),
  windowSeconds: z.number().int().min(1).max(86_400),
  max: z.number().int().min(1).max(1000),
});

/** Rate limiting for the sign-in and password-reset forms, which run in the web app. */
internalRouter.post(
  "/rate-limit",
  route(async (req) => {
    const d = rateLimitInput.parse(body(req));
    const subject = d.bucket.endsWith("-account") ? d.ip.trim().toLowerCase() : d.ip;
    return ok(await rateLimit(`${d.bucket}:${hashIp(subject)}`, { windowSeconds: d.windowSeconds, max: d.max }));
  }),
);
