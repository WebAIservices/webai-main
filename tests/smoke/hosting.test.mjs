import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { test } from "node:test";
import { setTimeout as pause } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const port = Number(process.env.HOSTING_TEST_PORT ?? 3217);
const publicOrigin = "https://webaiservices.com";

test("the combined production listener serves Next.js and keeps Express guards in place", async (t) => {
  const internalKey = randomUUID();
  const worker = spawn(process.execPath, ["--enable-source-maps", "frontend/production-server.mjs"], {
    cwd: root,
    env: {
      ...process.env,
      PORT: String(port),
      NEXT_PUBLIC_SITE_URL: publicOrigin,
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "",
      SUPABASE_URL: "",
      SUPABASE_PUBLISHABLE_KEY: "",
      SUPABASE_SECRET_KEY: "",
      TURNSTILE_SECRET_KEY: "",
      SANITY_REVALIDATE_SECRET: "",
      NEXT_PUBLIC_SENTRY_DSN: "",
      SENTRY_DSN: "",
      NEXT_TELEMETRY_DISABLED: "1",
      INTERNAL_API_KEY: internalKey,
      WEB_ORIGIN: publicOrigin,
    },
  });
  const exited = once(worker, "exit");
  t.after(async () => {
    if (worker.exitCode === null && worker.signalCode === null) worker.kill();
    await exited;
  });

  let logs = "";
  worker.stdout.on("data", (chunk) => { logs += chunk; });
  worker.stderr.on("data", (chunk) => { logs += chunk; });
  const listening = `listening on 0.0.0.0:${port} (PID ${worker.pid})`;
  for (let attempt = 0; attempt < 100 && !logs.includes(listening) && worker.exitCode === null; attempt += 1) {
    await pause(100);
  }
  assert.ok(logs.includes(listening), logs);

  const request = (path, { headers, ...options } = {}) =>
    fetch(`http://127.0.0.1:${port}${path}`, {
      signal: AbortSignal.timeout(10_000),
      redirect: "manual",
      ...options,
      headers: { host: new URL(publicOrigin).host, "x-forwarded-proto": "https", ...headers },
    });

  assert.equal((await request("/")).status, 200);
  const page = await request("/get-quote");
  assert.equal(page.status, 200);
  assert.ok(page.headers.get("content-security-policy"));
  const html = await page.text();
  assert.match(html, /Send us a message/);
  const stylesheet = html.match(/href="(\/_next\/static\/[^"]+\.css)"/)?.[1];
  assert.ok(stylesheet);
  assert.equal((await request(stylesheet)).status, 200);
  const image = await request("/_next/image?url=%2Fbrand%2Fmark.png&w=64&q=75");
  assert.equal(image.status, 200);
  assert.match(image.headers.get("content-type"), /^image\//);

  const contact = await request("/contact");
  assert.equal(contact.status, 308);
  assert.equal(contact.headers.get("location"), "/get-quote");
  const callback = await request("/auth/confirm");
  assert.equal(callback.status, 307);
  assert.equal(callback.headers.get("location"), `${publicOrigin}/login?error=link`);
  const dashboard = await request("/dashboard/leads");
  assert.equal(dashboard.status, 307);
  assert.equal(dashboard.headers.get("x-robots-tag"), "noindex, nofollow");
  assert.equal(new URL(dashboard.headers.get("location"), publicOrigin).origin, publicOrigin);
  const revalidate = await request("/api/revalidate", { method: "POST" });
  assert.equal(revalidate.status, 501);
  assert.equal((await revalidate.json()).error.code, "not_configured");

  const health = await request("/health");
  assert.equal(health.status, 200);
  assert.equal((await health.json()).data.status, "up");
  assert.equal((await request("/v1/enquiries")).status, 401);
  assert.equal((await request("/internal/rate-limit", { method: "POST" })).status, 401);
  const signedInternalCall = await request("/internal/rate-limit", {
    method: "POST",
    headers: { "content-type": "application/json", "x-internal-key": internalKey },
    body: JSON.stringify({ bucket: "login", ip: "192.0.2.1", windowSeconds: 60, max: 10 }),
  });
  assert.equal(signedInternalCall.status, 200);
  assert.equal((await signedInternalCall.json()).data.allowed, true);

  const enquiry = { fullName: "Production Smoke Test", email: "hosting@example.test", message: "A website." };
  const submit = (body) => request("/v1/quote", {
    method: "POST",
    headers: { "content-type": "application/json", origin: publicOrigin },
    body: JSON.stringify(body),
  });
  const invalid = await submit({ ...enquiry, message: " " });
  assert.equal(invalid.status, 422);
  assert.equal((await invalid.json()).error.code, "validation_error");
  assert.equal((await submit({ ...enquiry, company_website: "filled" })).status, 422);
  const automated = await submit({ ...enquiry, elapsedMs: 300 });
  assert.equal(automated.status, 400);
  assert.equal((await automated.json()).error.code, "spam_check_failed");
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const unavailable = await submit(enquiry);
    assert.equal(unavailable.status, 503);
    assert.equal((await unavailable.json()).error.code, "service_unavailable");
  }
  const limited = await submit(enquiry);
  assert.equal(limited.status, 429);
  assert.ok(limited.headers.get("retry-after"));
});
