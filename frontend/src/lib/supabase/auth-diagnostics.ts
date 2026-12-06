import "server-only";
import { createHash } from "node:crypto";
import type { SupabaseAuthConfig } from "@agency/shared/config/supabase";

const configurationCodes = ["invalid_api_key", "missing_api_key", "api_key_invalid", "apikey_invalid", "email_provider_disabled"];
const knownCodes = new Set([
  ...configurationCodes, "invalid_credentials", "email_not_confirmed", "user_not_found", "user_banned",
  "bad_jwt", "over_request_rate_limit", "request_timeout", "unexpected_failure", "validation_failed", "captcha_failed",
]);
const configurationMessages = ["Invalid API key", "No API key found in request", "Email logins are disabled"];
const knownMessages = [
  ...configurationMessages, "Invalid login credentials", "Email not confirmed", "User not found", "User is banned",
];

/**
 * Logs the provider result without copying request data or arbitrary provider text.
 *
 * Failures always log the provider status and a known error code. The project
 * host and API-key fingerprint, and success lines, are diagnostics for
 * troubleshooting a misconfigured deployment: they are only logged when
 * CRM_AUTH_DIAGNOSTICS=1, which is off by default.
 */
export function reportPasswordSignIn(
  config: SupabaseAuthConfig,
  error: { status?: number; code?: string; message: string } | null,
): string | null {
  const diagnosticsOn = process.env.CRM_AUTH_DIAGNOSTICS === "1";
  if (!error && !diagnosticsOn) return null;

  const diagnostic = diagnosticsOn
    ? {
        projectHost: new URL(config.url).hostname,
        keyFingerprint: createHash("sha256").update(config.publishableKey).digest("hex").slice(0, 12),
      }
    : {};
  if (!error) {
    console.info("[crm-auth] password_sign_in_succeeded", diagnostic);
    return null;
  }

  const code = error.code && knownCodes.has(error.code) ? error.code : error.code ? "unrecognized" : null;
  const providerMessage = error.message.trim().toLowerCase();
  const message = knownMessages.find((label) => label.toLowerCase() === providerMessage);
  const status = typeof error.status === "number" ? error.status : null;
  console.warn("[crm-auth] password_sign_in_failed", {
    ...diagnostic,
    status,
    code,
    message: message ?? "Unrecognized Supabase authentication error",
  });
  // Keep the browser message identical for account-specific failures.
  if (status === 0 || (status !== null && status >= 500)
    || (code && configurationCodes.includes(code)) || (message && configurationMessages.includes(message))) {
    return "Sign-in is temporarily unavailable. Please try again or contact the site administrator.";
  }
  return "Email or password is incorrect.";
}
