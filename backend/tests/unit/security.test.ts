import express from "express";
import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp, resolveForwardedClientIp } from "@/app";
import { trustedProxyHops } from "@/lib/security/request";
import { turnstileMode, verifyTurnstile } from "@/lib/security/turnstile";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("client IP behind the reverse proxy", () => {
  it("ignores addresses prepended by the client", () => {
    expect(resolveForwardedClientIp("127.0.0.1", "6.6.6.6, 203.0.113.7", 1)).toBe("203.0.113.7");
    expect(resolveForwardedClientIp("127.0.0.1", ["6.6.6.6", "203.0.113.7"], 1)).toBe("203.0.113.7");
  });

  it("uses the socket address when no proxy is trusted or no header is sent", () => {
    expect(resolveForwardedClientIp("198.51.100.1", "6.6.6.6", 0)).toBe("198.51.100.1");
    expect(resolveForwardedClientIp("::ffff:198.51.100.1", undefined, 1)).toBe("198.51.100.1");
  });

  it("matches Express's own trust-proxy resolution, which the API rate limits use", async () => {
    const probe = express();
    probe.set("trust proxy", trustedProxyHops());
    probe.get("/", (req, res) => {
      res.json({ express: req.ip, resolver: resolveForwardedClientIp(req.socket.remoteAddress, req.headers["x-forwarded-for"]) });
    });
    for (const xff of ["203.0.113.7", "6.6.6.6, 203.0.113.7", "1.1.1.1,2.2.2.2, 203.0.113.7"]) {
      const res = await request(probe).get("/").set("X-Forwarded-For", xff);
      expect(res.body.resolver).toBe("203.0.113.7");
      expect(res.body.express).toBe(res.body.resolver);
    }
  });

  it("rejects invalid TRUST_PROXY_HOPS values", () => {
    vi.stubEnv("TRUST_PROXY_HOPS", "abc");
    expect(trustedProxyHops()).toBe(1);
    vi.stubEnv("TRUST_PROXY_HOPS", "2");
    expect(trustedProxyHops()).toBe(2);
  });
});

describe("public form rate limits", () => {
  it("cannot be bypassed by rotating a spoofed X-Forwarded-For", async () => {
    const app = createApp();
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) {
      const res = await request(app)
        .post("/v1/newsletter")
        .set("X-Forwarded-For", `10.0.0.${i}, 192.0.2.55`)
        .send({ email: `spoof-${i}-${Date.now()}@example.com`, source: "footer", elapsedMs: 5000 });
      statuses.push(res.status);
      if (res.status === 429) expect(Number(res.headers["retry-after"])).toBeGreaterThan(0);
    }
    expect(statuses.slice(0, 5)).toEqual([201, 201, 201, 201, 201]);
    expect(statuses[5]).toBe(429);
  });
});

describe("internal sign-in rate limits", () => {
  const app = createApp();

  it("keys account buckets by the normalised email and reports retry time", async () => {
    const send = (ip: string) =>
      request(app).post("/internal/rate-limit").send({ bucket: "login-account", ip, windowSeconds: 900, max: 2 });
    expect((await send("Owner@Example.test")).body.data.allowed).toBe(true);
    expect((await send(" owner@example.test ")).body.data.allowed).toBe(true);
    const blocked = await send("OWNER@EXAMPLE.TEST");
    expect(blocked.body.data).toMatchObject({ allowed: false });
    expect(blocked.body.data.retryAfter).toBeGreaterThan(0);
    expect(blocked.body.data.retryAfter).toBeLessThanOrEqual(900);
    expect((await send("other@example.test")).body.data.allowed).toBe(true);
  });

  it("keeps IP and account buckets separate", async () => {
    const send = (bucket: string) => request(app).post("/internal/rate-limit").send({ bucket, ip: "shared-subject", windowSeconds: 60, max: 1 });
    expect((await send("reset")).body.data.allowed).toBe(true);
    expect((await send("reset-account")).body.data.allowed).toBe(true);
    expect((await send("reset")).body.data.allowed).toBe(false);
  });

  it("rejects unknown buckets", async () => {
    const res = await request(app).post("/internal/rate-limit").send({ bucket: "other", ip: "x", windowSeconds: 60, max: 1 });
    expect(res.status).toBe(422);
  });

  it("requires the internal key when one is configured", async () => {
    vi.stubEnv("INTERNAL_API_KEY", "test-internal-key-not-real");
    const body = { bucket: "login", ip: "192.0.2.10", windowSeconds: 60, max: 5 };
    expect((await request(app).post("/internal/rate-limit").send(body)).status).toBe(401);
    expect((await request(app).post("/internal/rate-limit").set("X-Internal-Key", "wrong").send(body)).status).toBe(401);
    expect((await request(app).post("/internal/rate-limit").set("X-Internal-Key", "test-internal-key-not-real").send(body)).status).toBe(200);
  });
});

describe("Turnstile", () => {
  const siteverify = (payload: object, status = 200) =>
    vi.fn(async (_url: string, _init?: RequestInit) => new Response(JSON.stringify(payload), { status }));

  it("picks the mode from the environment", () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    vi.stubEnv("NODE_ENV", "test");
    expect(turnstileMode()).toBe("off");
    vi.stubEnv("NODE_ENV", "production");
    expect(turnstileMode()).toBe("monitor");
    vi.stubEnv("TURNSTILE_REQUIRED", "true");
    expect(turnstileMode()).toBe("misconfigured");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "test-secret");
    expect(turnstileMode()).toBe("enforce");
  });

  it("accepts but warns in production monitor mode", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    vi.stubEnv("NODE_ENV", "production");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(verifyTurnstile(undefined, "192.0.2.1", { action: "quote" })).resolves.toEqual({ success: true, mode: "monitor" });
    expect(warn.mock.calls.length).toBeLessThanOrEqual(1);
  });

  it("rejects when TURNSTILE_REQUIRED is set without a secret", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    vi.stubEnv("TURNSTILE_REQUIRED", "true");
    vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(verifyTurnstile("token", "192.0.2.1")).resolves.toMatchObject({ success: false, reason: "not_configured" });
  });

  describe("enforced", () => {
    const enforce = () => {
      vi.stubEnv("TURNSTILE_SECRET_KEY", "test-secret-value");
      vi.stubEnv("TURNSTILE_ALLOWED_HOSTNAMES", "webaiservices.example");
      vi.spyOn(console, "warn").mockImplementation(() => {});
      vi.spyOn(console, "error").mockImplementation(() => {});
    };

    it("requires a token", async () => {
      enforce();
      await expect(verifyTurnstile(undefined, "192.0.2.1")).resolves.toMatchObject({ success: false, reason: "missing_token" });
      await expect(verifyTurnstile("x".repeat(2049), "192.0.2.1")).resolves.toMatchObject({ success: false, reason: "invalid_token" });
    });

    it("accepts a valid token for the right hostname and action", async () => {
      enforce();
      const fetchMock = siteverify({ success: true, hostname: "webaiservices.example", action: "quote" });
      vi.stubGlobal("fetch", fetchMock);
      await expect(verifyTurnstile("good-token", "192.0.2.1", { action: "quote" })).resolves.toEqual({ success: true, mode: "enforce" });
      const body = fetchMock.mock.calls[0]?.[1]?.body as URLSearchParams;
      expect(body.get("remoteip")).toBe("192.0.2.1");
    });

    it("rejects invalid tokens, other hostnames and other actions", async () => {
      enforce();
      vi.stubGlobal("fetch", siteverify({ success: false, "error-codes": ["timeout-or-duplicate"] }));
      await expect(verifyTurnstile("t", "ip")).resolves.toMatchObject({ reason: "invalid_token" });
      vi.stubGlobal("fetch", siteverify({ success: true, hostname: "evil.example", action: "quote" }));
      await expect(verifyTurnstile("t", "ip", { action: "quote" })).resolves.toMatchObject({ reason: "hostname_mismatch" });
      vi.stubGlobal("fetch", siteverify({ success: true, hostname: "webaiservices.example", action: "careers" }));
      await expect(verifyTurnstile("t", "ip", { action: "quote" })).resolves.toMatchObject({ reason: "action_mismatch" });
    });

    it("fails closed when Cloudflare is unreachable or errors", async () => {
      enforce();
      vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("fetch failed"); }));
      await expect(verifyTurnstile("t", "ip")).resolves.toMatchObject({ success: false, reason: "unavailable" });
      vi.stubGlobal("fetch", siteverify({}, 500));
      await expect(verifyTurnstile("t", "ip")).resolves.toMatchObject({ success: false, reason: "unavailable" });
    });

    it("never logs the token or the secret", async () => {
      enforce();
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      vi.stubGlobal("fetch", siteverify({ success: false, "error-codes": ["invalid-input-response"] }));
      await verifyTurnstile("secret-looking-token-123", "ip");
      vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("secret-looking-token-123 test-secret-value"); }));
      await verifyTurnstile("secret-looking-token-123", "ip");
      const logged = JSON.stringify([...warn.mock.calls, ...error.mock.calls]);
      expect(logged).not.toContain("secret-looking-token-123");
      expect(logged).not.toContain("test-secret-value");
    });

    it("maps an outage to 503 and a bad token to a spam rejection on public forms", async () => {
      enforce();
      const app = createApp();
      const form = { fullName: "Test Buyer", email: "buyer@example.test", message: "A new website please.", elapsedMs: 5000, turnstileToken: "t" };
      vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("fetch failed"); }));
      const down = await request(app).post("/v1/quote").set("X-Forwarded-For", "192.0.2.81").send(form);
      expect(down.status).toBe(503);
      vi.stubGlobal("fetch", siteverify({ success: false }));
      const bad = await request(app).post("/v1/quote").set("X-Forwarded-For", "192.0.2.82").send(form);
      expect(bad.status).toBe(400);
      expect(bad.body.error.code).toBe("spam_check_failed");
    });
  });
});
