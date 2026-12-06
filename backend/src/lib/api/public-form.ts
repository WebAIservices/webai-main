import type { Request } from "express";
import type { z } from "zod";
import { errors, type ApiReply } from "@/lib/api/response";
import { rateLimit } from "@/lib/security/rate-limit";
import { clientIp, hashIp } from "@/lib/security/request";
import { looksAutomated, verifyTurnstile } from "@/lib/security/turnstile";
import { fieldErrors } from "@agency/shared/lib/validation/schemas";

type Guarded<T> = { ok: true; data: T; ipHash: string; userAgent: string } | { ok: false; reply: ApiReply };

/**
 * Shared pipeline for public form endpoints:
 * size-capped JSON (express.json) → rate limit → validation → honeypot/timing → Turnstile.
 */
export async function guardPublicForm<S extends z.ZodType>(
  req: Request,
  schema: S,
  opts: { name: string; windowSeconds: number; max: number; requireHuman?: boolean },
): Promise<Guarded<z.output<S>>> {
  const ip = clientIp(req);
  const ipHash = hashIp(ip);

  const limit = await rateLimit(`${opts.name}:${ipHash}`, { windowSeconds: opts.windowSeconds, max: opts.max });
  if (!limit.allowed) return { ok: false, reply: errors.rateLimited(limit.retryAfter) };

  if (!req.is("application/json") || req.body === undefined || req.body === null || typeof req.body !== "object") {
    return { ok: false, reply: errors.badRequest("Send the form as JSON (max 64 KB).") };
  }

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return { ok: false, reply: errors.validation(fieldErrors(parsed.error)) };

  const data = parsed.data as z.output<S> & { company_website?: string; elapsedMs?: number; turnstileToken?: string };
  if (looksAutomated(data)) return { ok: false, reply: errors.spam() };

  if (opts.requireHuman !== false) {
    // The form name doubles as the Turnstile action the widget was rendered with.
    const human = await verifyTurnstile(data.turnstileToken, ip, { action: opts.name });
    if (!human.success) {
      const unavailable = human.reason === "unavailable" || human.reason === "not_configured";
      return {
        ok: false,
        reply: unavailable
          ? errors.unavailable("We could not verify this submission right now. Please try again in a minute or email us.")
          : errors.spam(),
      };
    }
  }

  return { ok: true, data, ipHash, userAgent: String(req.headers["user-agent"] ?? "").slice(0, 300) };
}
