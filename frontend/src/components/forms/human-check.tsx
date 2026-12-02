"use client";

import { Turnstile } from "@marsidev/react-turnstile";

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/**
 * Cloudflare Turnstile (managed, usually invisible). Renders nothing when no
 * site key is configured — the server then relies on honeypot, timing and
 * rate limits, and says so in its logs.
 */
export function HumanCheck({ onToken }: { onToken: (token: string | undefined) => void }) {
  if (!siteKey) return null;
  return (
    <Turnstile
      siteKey={siteKey}
      onSuccess={(token) => onToken(token)}
      onExpire={() => onToken(undefined)}
      onError={() => onToken(undefined)}
      options={{ theme: "light", size: "flexible", appearance: "interaction-only" }}
    />
  );
}

export const humanCheckEnabled = Boolean(siteKey);
