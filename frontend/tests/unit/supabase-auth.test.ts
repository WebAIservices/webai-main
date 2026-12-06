import { createHash } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getSupabaseAuthConfig } from "@agency/shared/config/supabase";
import { reportPasswordSignIn } from "@/lib/supabase/auth-diagnostics";
import { getServerClient } from "@/lib/supabase/server";

vi.mock("next/headers", () => ({
  cookies: async () => ({ getAll: () => [], set: vi.fn() }),
}));

const url = "https://local-test.supabase.co";
const key = "sb_publishable_RRRRRRRRRRRRRRRRRRRRRR_00000002";
const fingerprint = createHash("sha256").update(key).digest("hex").slice(0, 12);
const config = { url, publishableKey: key };

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("CRM runtime configuration", () => {
  it("uses the worker values and strips whitespace and CRLF", () => {
    expect(getSupabaseAuthConfig({
      NEXT_PUBLIC_SUPABASE_URL: ` ${url}\r\n`,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: ` ${key}\r\n`,
      SUPABASE_URL: "https://legacy.example.test",
      SUPABASE_PUBLISHABLE_KEY: "legacy-key",
    })).toEqual(config);
  });

  it("supports the legacy names when public variables are empty", () => {
    expect(getSupabaseAuthConfig({
      NEXT_PUBLIC_SUPABASE_URL: " ",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "\r\n",
      SUPABASE_URL: url,
      SUPABASE_PUBLISHABLE_KEY: key,
    })).toEqual(config);
    expect(getSupabaseAuthConfig({ NEXT_PUBLIC_SUPABASE_URL: url })).toBeNull();
  });

  it("passes the runtime publishable key to the installed SDK for password sign-in", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", url);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", ` ${key}\r\n`);
    let sentHeaders: Headers | undefined;
    let tokenUrl: string | undefined;
    const mockFetch = vi.fn(async (input: string, init?: RequestInit) => {
      tokenUrl = input;
      sentHeaders = new Headers(init?.headers);
      return Response.json({ error_code: "invalid_credentials", message: "Invalid login credentials" }, { status: 400 });
    });
    vi.stubGlobal("fetch", mockFetch);

    const client = await getServerClient();
    const { error } = await client.auth.signInWithPassword({ email: "unit@example.test", password: "fixture-password" });
    expect(error?.code).toBe("invalid_credentials");
    expect(tokenUrl).toBe(`${url}/auth/v1/token?grant_type=password`);
    expect(sentHeaders?.get("apikey")).toBe(key);
    expect(sentHeaders?.get("authorization")).toBe(`Bearer ${key}`);
  });
});

describe("CRM authentication diagnostics", () => {
  it("records the provider status and safe API-key failure without blaming the password", () => {
    vi.stubEnv("CRM_AUTH_DIAGNOSTICS", "1");
    const log = vi.spyOn(console, "warn").mockImplementation(() => {});
    const message = reportPasswordSignIn(config, { status: 401, code: "invalid_api_key", message: "Invalid API key" });

    expect(message).toContain("temporarily unavailable");
    expect(log).toHaveBeenCalledWith("[crm-auth] password_sign_in_failed", {
      status: 401, code: "invalid_api_key", message: "Invalid API key",
      projectHost: "local-test.supabase.co", keyFingerprint: fingerprint,
    });
    expect(JSON.stringify(log.mock.calls)).not.toContain(key);
  });

  it("allows a missing gateway error code and keeps account-specific messages generic", () => {
    const log = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(reportPasswordSignIn(config, { status: 401, message: "Invalid API key" })).toContain("temporarily unavailable");
    expect(log.mock.calls[0]?.[1]).toMatchObject({ code: null, status: 401 });
    expect(reportPasswordSignIn(config, { status: 400, code: "email_not_confirmed", message: "Email not confirmed" }))
      .toBe("Email or password is incorrect.");
    expect(reportPasswordSignIn(config, { status: 400, code: "invalid_credentials", message: "Invalid login credentials" }))
      .toBe("Email or password is incorrect.");
  });

  it("does not log arbitrary provider text or codes", () => {
    const log = vi.spyOn(console, "warn").mockImplementation(() => {});
    reportPasswordSignIn(config, {
      status: 401,
      code: key,
      message: `Unexpected input: ${key} fixture-password fixture-token fixture-cookie`,
    });
    expect(log.mock.calls[0]?.[1]).toMatchObject({
      code: "unrecognized", message: "Unrecognized Supabase authentication error",
    });
    for (const value of [key, "fixture-password", "fixture-token", "fixture-cookie"]) {
      expect(JSON.stringify(log.mock.calls)).not.toContain(value);
    }
  });

  it("omits the project host and key fingerprint from failure logs by default", () => {
    vi.stubEnv("CRM_AUTH_DIAGNOSTICS", "");
    const log = vi.spyOn(console, "warn").mockImplementation(() => {});
    reportPasswordSignIn(config, { status: 401, code: "invalid_api_key", message: "Invalid API key" });
    expect(log).toHaveBeenCalledWith("[crm-auth] password_sign_in_failed", {
      status: 401, code: "invalid_api_key", message: "Invalid API key",
    });
    expect(JSON.stringify(log.mock.calls)).not.toContain(fingerprint);
  });

  it("logs a successful sign-in's fingerprint only when enabled", () => {
    const log = vi.spyOn(console, "info").mockImplementation(() => {});
    vi.stubEnv("CRM_AUTH_DIAGNOSTICS", "");
    expect(reportPasswordSignIn(config, null)).toBeNull();
    expect(log).not.toHaveBeenCalled();
    vi.stubEnv("CRM_AUTH_DIAGNOSTICS", "1");
    expect(reportPasswordSignIn(config, null)).toBeNull();
    expect(log).toHaveBeenCalledWith("[crm-auth] password_sign_in_succeeded", {
      projectHost: "local-test.supabase.co", keyFingerprint: fingerprint,
    });
  });
});
