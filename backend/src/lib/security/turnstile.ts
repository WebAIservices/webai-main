
/**
 * Verifies a Cloudflare Turnstile token server-side.
 * https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
 *
 * When Turnstile is not configured the check is skipped (honeypot, timing
 * and rate limits still apply) and `skipped: true` is returned so callers
 * can log it.
 */
export async function verifyTurnstile(token: string | undefined, ip: string): Promise<{ success: boolean; skipped?: boolean }> {
  if (!process.env.TURNSTILE_SECRET_KEY?.trim()) return { success: true, skipped: true };
  if (!token) return { success: false };
  try {
    const body = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token });
    if (ip && ip !== "unknown") body.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(8000),
    });
    const json = (await res.json()) as { success?: boolean };
    return { success: json.success === true };
  } catch (error) {
    console.error("[turnstile] verification request failed", error);
    return { success: false };
  }
}

/** Bots submit instantly; people take a few seconds. */
export function looksAutomated(input: { company_website?: string; elapsedMs?: number }): boolean {
  if (input.company_website && input.company_website.length > 0) return true;
  if (typeof input.elapsedMs === "number" && input.elapsedMs < 2500) return true;
  return false;
}
