import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  headers: new Headers(),
  limits: new Map<string, number>(),
  calls: [] as { bucket: string; subject: string }[],
  signInWithPassword: vi.fn(),
  resetPasswordForEmail: vi.fn(),
}));

vi.mock("next/headers", () => ({
  headers: async () => state.headers,
  cookies: async () => ({ getAll: () => [], set: vi.fn(), delete: vi.fn() }),
}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT:${to}`);
  },
}));
vi.mock("@agency/shared/config/supabase", () => ({
  getSupabaseAuthConfig: () => ({ url: "https://local-test.supabase.co", publishableKey: "sb_publishable_test" }),
}));
vi.mock("@/lib/auth/session", () => ({ authMode: () => "supabase", DEMO_COOKIE: "demo", demoMembers: [] }));
vi.mock("@/lib/supabase/auth-diagnostics", () => ({
  reportPasswordSignIn: (_config: unknown, error: unknown) => (error ? "Email or password is incorrect." : null),
}));
vi.mock("@/lib/supabase/server", () => ({
  getServerClient: async () => ({
    auth: { signInWithPassword: state.signInWithPassword, resetPasswordForEmail: state.resetPasswordForEmail },
  }),
}));
// In-memory stand-in for the API limiter: same fixed-window semantics, no network.
vi.mock("@/lib/api/server", () => ({
  apiRateLimit: async (bucket: string, subject: string, opts: { windowSeconds: number; max: number }) => {
    state.calls.push({ bucket, subject });
    const key = `${bucket}:${subject}`;
    const count = (state.limits.get(key) ?? 0) + 1;
    state.limits.set(key, count);
    const allowed = count <= opts.max;
    return { allowed, retryAfterSeconds: allowed ? 0 : opts.windowSeconds };
  },
}));

const { signIn, requestPasswordReset } = await import("@/features/auth/actions");

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [k, v] of Object.entries(values)) data.set(k, v);
  return data;
}

beforeEach(() => {
  state.headers = new Headers({ "x-forwarded-for": "203.0.113.7" });
  state.limits.clear();
  state.calls.length = 0;
  state.signInWithPassword.mockReset().mockResolvedValue({ error: { status: 400, code: "invalid_credentials", message: "Invalid login credentials" } });
  state.resetPasswordForEmail.mockReset().mockResolvedValue({ error: null });
  vi.unstubAllEnvs();
});

describe("sign-in rate limits", () => {
  it("lets a legitimate user sign in", async () => {
    state.signInWithPassword.mockResolvedValue({ error: null });
    await expect(signIn({}, form({ email: "Owner@Example.test", password: "correct horse", next: "/dashboard/leads" }))).rejects.toThrow(
      "REDIRECT:/dashboard/leads",
    );
    expect(state.signInWithPassword).toHaveBeenCalledWith({ email: "owner@example.test", password: "correct horse" });
  });

  it("blocks repeated attempts from one IP even when X-Forwarded-For is spoofed", async () => {
    for (let i = 0; i < 10; i++) {
      state.headers = new Headers({ "x-forwarded-for": `10.0.0.${i}, 203.0.113.7` });
      const result = await signIn({}, form({ email: `user${i}@example.test`, password: "wrong" }));
      expect(result.error).toBe("Email or password is incorrect.");
    }
    state.headers = new Headers({ "x-forwarded-for": "10.9.9.9, 203.0.113.7" });
    const blocked = await signIn({}, form({ email: "another@example.test", password: "wrong" }));
    expect(blocked.error).toMatch(/Too many attempts\. Please wait 15 minutes/);
    expect(state.signInWithPassword).toHaveBeenCalledTimes(10);
    expect(new Set(state.calls.filter((c) => c.bucket === "login").map((c) => c.subject))).toEqual(new Set(["203.0.113.7"]));
  });

  it("limits one account across many IPs, keyed by the normalised email", async () => {
    for (let i = 0; i < 20; i++) {
      state.headers = new Headers({ "x-forwarded-for": `198.51.100.${i}` });
      await signIn({}, form({ email: i % 2 ? "Victim@Example.test" : " victim@example.test ", password: "wrong" }));
    }
    state.headers = new Headers({ "x-forwarded-for": "198.51.100.200" });
    const blocked = await signIn({}, form({ email: "VICTIM@example.test", password: "wrong" }));
    expect(blocked.error).toMatch(/Too many attempts/);
    expect(state.signInWithPassword).toHaveBeenCalledTimes(20);
    // Other accounts are unaffected.
    const other = await signIn({}, form({ email: "someone@example.test", password: "wrong" }));
    expect(other.error).toBe("Email or password is incorrect.");
  });

  it("returns the same message for unknown accounts and wrong passwords", async () => {
    const unknown = await signIn({}, form({ email: "nobody@example.test", password: "x" }));
    state.signInWithPassword.mockResolvedValue({ error: { status: 400, code: "invalid_credentials", message: "Invalid login credentials" } });
    const wrong = await signIn({}, form({ email: "owner@example.test", password: "x" }));
    expect(unknown).toEqual(wrong);
  });
});

describe("password reset rate limits", () => {
  it("sends a reset link for a legitimate request", async () => {
    const result = await requestPasswordReset({}, form({ email: "Owner@Example.test" }));
    expect(result.message).toMatch(/reset link is on its way/);
    expect(state.resetPasswordForEmail).toHaveBeenCalledWith("owner@example.test", expect.any(Object));
  });

  it("stops emailing one account but answers identically (no enumeration)", async () => {
    const results = [];
    for (let i = 0; i < 5; i++) {
      state.headers = new Headers({ "x-forwarded-for": `198.51.100.${i}` });
      results.push(await requestPasswordReset({}, form({ email: "owner@example.test" })));
    }
    expect(state.resetPasswordForEmail).toHaveBeenCalledTimes(3);
    expect(new Set(results.map((r) => JSON.stringify(r))).size).toBe(1);
  });

  it("limits resets per IP despite spoofed headers", async () => {
    for (let i = 0; i < 5; i++) {
      state.headers = new Headers({ "x-forwarded-for": `10.0.0.${i}, 203.0.113.7` });
      await requestPasswordReset({}, form({ email: `user${i}@example.test` }));
    }
    state.headers = new Headers({ "x-forwarded-for": "10.0.0.99, 203.0.113.7" });
    expect(await requestPasswordReset({}, form({ email: "late@example.test" }))).toEqual({ error: "Too many requests. Please try again later." });
  });
});
