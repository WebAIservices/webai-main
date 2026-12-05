"use client";

import type { Ref } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";

const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/**
 * Cloudflare Turnstile (managed, usually invisible). Renders nothing when no
 * site key is configured — the server then relies on honeypot, timing and
 * rate limits, and says so in its logs.
 */
export function HumanCheck({ onToken, widgetRef }: {
  onToken: (token: string | undefined) => void;
  widgetRef?: Ref<TurnstileInstance | undefined>;
}) {
  if (!siteKey) return null;
  return (
    <Turnstile
      ref={widgetRef}
      siteKey={siteKey}
      onSuccess={(token) => onToken(token)}
      onExpire={() => onToken(undefined)}
      onError={() => onToken(undefined)}
      options={{ theme: "light", size: "flexible", appearance: "interaction-only" }}
    />
  );
}

export const humanCheckEnabled = Boolean(siteKey);
