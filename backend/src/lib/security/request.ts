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

/** Number of reverse proxies in front of the Node process (Enhance's web server = 1). */
export function trustedProxyHops(): number {
  const hops = Number(process.env.TRUST_PROXY_HOPS ?? 1);
  return Number.isInteger(hops) && hops >= 0 && hops <= 10 ? hops : 1;
}

/**
 * The same rule Express applies with a numeric `trust proxy`: walk the chain
 * from the socket address backwards through X-Forwarded-For and stop after
 * `hops` trusted proxies. Entries further left were written by the client and
 * are never trusted, so prepending fake addresses changes nothing.
 *
 * Used by the single-process production server to hand Next.js the same client
 * address the API sees.
 */
export function resolveForwardedClientIp(remoteAddress: string | undefined, forwardedFor: string | string[] | undefined, hops = trustedProxyHops()): string {
  const header = Array.isArray(forwardedFor) ? forwardedFor.join(",") : (forwardedFor ?? "");
  const chain = [remoteAddress ?? "", ...header.split(",").map((part) => part.trim()).filter(Boolean).reverse()];
  const ip = chain[Math.min(hops, chain.length - 1)] ?? "";
  return normalizeIp(ip) || "unknown";
}

/** Strips the IPv4-mapped IPv6 prefix so one client has one key. */
export function normalizeIp(ip: string): string {
  const trimmed = ip.trim();
  return trimmed.toLowerCase().startsWith("::ffff:") && trimmed.includes(".") ? trimmed.slice(7) : trimmed;
}

/** Stored instead of raw IPs: enough to spot abuse, not enough to identify someone. */
export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT ?? "dev-only-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}
