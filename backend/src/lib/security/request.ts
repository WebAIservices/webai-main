import { createHash } from "node:crypto";
import type { Request } from "express";

/**
 * Express resolves the client address from X-Forwarded-For according to the
 * `trust proxy` setting (configured in app.ts), so spoofed headers are ignored
 * unless the request came through a trusted proxy.
 */
export function clientIp(req: Request): string {
  return req.ip || req.socket.remoteAddress || "unknown";
}

/** Stored instead of raw IPs: enough to spot abuse, not enough to identify someone. */
export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT ?? "dev-only-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}
