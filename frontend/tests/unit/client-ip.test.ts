import { describe, expect, it } from "vitest";
import { CLIENT_IP_HEADER, resolveClientIp } from "@/lib/security/client-ip";

const h = (values: Record<string, string>) => new Headers(values);

describe("client IP for auth rate limits", () => {
  it("ignores addresses the client prepends to X-Forwarded-For", () => {
    // Enhance appends the real address; everything before it came from the client.
    expect(resolveClientIp(h({ "x-forwarded-for": "1.1.1.1, 203.0.113.7" }), {})).toBe("203.0.113.7");
    expect(resolveClientIp(h({ "x-forwarded-for": "9.9.9.9,8.8.8.8, 203.0.113.7" }), {})).toBe("203.0.113.7");
  });

  it("gives every spoofed variant from one client the same key", () => {
    const keys = ["1.1.1.1", "2.2.2.2", "10.0.0.1, 3.3.3.3"].map((fake) =>
      resolveClientIp(h({ "x-forwarded-for": `${fake}, 198.51.100.4` }), {}),
    );
    expect(new Set(keys)).toEqual(new Set(["198.51.100.4"]));
  });

  it("honours TRUST_PROXY_HOPS for chains of proxies", () => {
    expect(resolveClientIp(h({ "x-forwarded-for": "6.6.6.6, 203.0.113.7, 10.0.0.2" }), { TRUST_PROXY_HOPS: "2" })).toBe("203.0.113.7");
    expect(resolveClientIp(h({ "x-forwarded-for": "203.0.113.7" }), { TRUST_PROXY_HOPS: "5" })).toBe("203.0.113.7");
  });

  it("trusts the production server's header only when the server says so", () => {
    const headers = h({ [CLIENT_IP_HEADER]: "6.6.6.6", "x-forwarded-for": "203.0.113.7" });
    expect(resolveClientIp(headers, {})).toBe("203.0.113.7");
    expect(resolveClientIp(headers, { WEBAI_CLIENT_IP_HEADER_TRUSTED: "1" })).toBe("6.6.6.6");
  });

  it("normalises IPv4-mapped IPv6 and handles missing headers", () => {
    expect(resolveClientIp(h({ "x-forwarded-for": "::ffff:203.0.113.7" }), {})).toBe("203.0.113.7");
    expect(resolveClientIp(h({}), {})).toBe("unknown");
  });
});
