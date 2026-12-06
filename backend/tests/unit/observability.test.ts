import type { ErrorEvent } from "@sentry/node";
import { describe, expect, it } from "vitest";
import { scrubEvent } from "@/instrument";
import { checkEnvironment } from "@/lib/env-check";

describe("environment report", () => {
  it("accepts an empty development environment", () => {
    expect(checkEnvironment({ NODE_ENV: "development" })).toEqual([]);
  });

  it("flags malformed values without printing them", () => {
    const issues = checkEnvironment({
      NODE_ENV: "development",
      NEXT_PUBLIC_SITE_URL: "not a url secret-value",
      PORT: "99999",
      TRUST_PROXY_HOPS: "-1",
      TURNSTILE_REQUIRED: "yes",
    });
    expect(issues.map((i) => i.name).sort()).toEqual(["NEXT_PUBLIC_SITE_URL", "PORT", "TRUST_PROXY_HOPS", "TURNSTILE_REQUIRED"]);
    expect(issues.every((i) => i.level === "error")).toBe(true);
    expect(JSON.stringify(issues)).not.toContain("secret-value");
  });

  it("reports missing production security settings as errors and off integrations as warnings", () => {
    const issues = checkEnvironment({ NODE_ENV: "production" });
    const errors = issues.filter((i) => i.level === "error").map((i) => i.name);
    expect(errors).toEqual(expect.arrayContaining(["INTERNAL_API_KEY", "IP_HASH_SALT"]));
    const warnings = issues.filter((i) => i.level === "warning").map((i) => i.name);
    expect(warnings).toEqual(expect.arrayContaining(["TURNSTILE_SECRET_KEY", "SENTRY_DSN", "RESEND_API_KEY"]));
  });

  it("is quiet for a complete production environment", () => {
    expect(
      checkEnvironment({
        NODE_ENV: "production",
        NEXT_PUBLIC_SITE_URL: "https://example.test",
        WEB_ORIGIN: "https://example.test",
        INTERNAL_API_KEY: "x",
        IP_HASH_SALT: "x",
        NEXT_PUBLIC_SUPABASE_URL: "https://project.supabase.example",
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "x",
        SUPABASE_SECRET_KEY: "x",
        RESEND_API_KEY: "x",
        EMAIL_FROM: "Team <team@example.test>",
        TURNSTILE_SECRET_KEY: "x",
        NEXT_PUBLIC_SENTRY_DSN: "https://key@sentry.example/1",
      }),
    ).toEqual([]);
  });
});

describe("Sentry scrubbing", () => {
  it("removes bodies, cookies, query strings, auth and IP headers", () => {
    const event = scrubEvent({
      type: undefined,
      request: {
        url: "https://example.test/v1/leads?token=abc",
        query_string: "token=abc",
        data: { password: "hunter2" },
        cookies: { session: "s" },
        headers: { authorization: "Bearer t", cookie: "a=b", "x-internal-key": "k", "x-forwarded-for": "1.2.3.4", "user-agent": "UA" },
      },
      user: { id: "u1", email: "person@example.test", ip_address: "1.2.3.4" },
    } as ErrorEvent);
    expect(event.request).toEqual({ url: "https://example.test/v1/leads", headers: { "user-agent": "UA" } });
    expect(event.user).toEqual({ id: "u1" });
  });
});
