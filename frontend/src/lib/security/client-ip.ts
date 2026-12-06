import "server-only";

/**
 * Client address for server actions (sign-in and password-reset rate limits).
 *
 * In production, frontend/production-server.mjs resolves the address with the
 * API's proxy-hop rule, overwrites `x-webai-client-ip` on every request and
 * sets WEBAI_CLIENT_IP_HEADER_TRUSTED=1. Only then is that header believed.
 *
 * Anywhere else (next dev, next start) the right-most X-Forwarded-For entries
 * are used: they are appended by the proxies in front of the app, whereas
 * entries further left are whatever the client sent. The left-most entry is
 * never used, because a client can put any address there.
 */

export const CLIENT_IP_HEADER = "x-webai-client-ip";

interface HeaderReader {
  get(name: string): string | null;
}

function proxyHops(env: Partial<Record<string, string | undefined>>): number {
  const hops = Number(env.TRUST_PROXY_HOPS ?? 1);
  return Number.isInteger(hops) && hops >= 0 && hops <= 10 ? hops : 1;
}

function normalize(ip: string): string {
  const trimmed = ip.trim();
  return trimmed.toLowerCase().startsWith("::ffff:") && trimmed.includes(".") ? trimmed.slice(7) : trimmed;
}

type EnvReader = Partial<Record<string, string | undefined>>;

export function resolveClientIp(headers: HeaderReader, env: EnvReader = process.env): string {
  if (env.WEBAI_CLIENT_IP_HEADER_TRUSTED === "1") {
    const trusted = headers.get(CLIENT_IP_HEADER)?.trim();
    if (trusted) return normalize(trusted);
  }
  const chain = (headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (chain.length === 0) return "unknown";
  // Next.js appends the socket address when the header is absent, so the last
  // entry is always written by us or a proxy. With N trusted proxies, the
  // client is the N-th entry from the right (never further left than the first).
  const hops = proxyHops(env);
  const index = Math.max(chain.length - Math.max(hops, 1), 0);
  return normalize(chain[index] ?? "") || "unknown";
}
