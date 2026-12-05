import request from "supertest";
import { describe, expect, it } from "vitest";
import { demoMembers, DEMO_HEADER } from "@agency/shared/lib/auth/members";
import { createApp } from "@/app";

/**
 * HTTP-level tests of the API in development demo mode (no Supabase): auth,
 * role permissions, validation, the error envelope and the public forms.
 */
const app = createApp();
const [admin, sales, operations] = demoMembers as [(typeof demoMembers)[0], (typeof demoMembers)[0], (typeof demoMembers)[0]];
const as = (m: { id: string }) => ({ [DEMO_HEADER]: m.id });

describe("health and routing", () => {
  it("reports health", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe("up");
  });

  it("returns the JSON envelope for unknown endpoints", async () => {
    const res = await request(app).get("/v1/nope").set(as(admin));
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ ok: false, error: { code: "not_found" } });
  });

  it("sets security headers and no x-powered-by", async () => {
    const res = await request(app).get("/health");
    expect(res.headers["x-powered-by"]).toBeUndefined();
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["content-security-policy"]).toContain("default-src 'none'");
  });
});

describe("CORS", () => {
  it("allows the configured web origin and not others", async () => {
    const good = await request(app).options("/v1/contact").set("Origin", "http://localhost:3000").set("Access-Control-Request-Method", "POST");
    expect(good.headers["access-control-allow-origin"]).toBe("http://localhost:3000");
    const bad = await request(app).options("/v1/contact").set("Origin", "https://evil.example").set("Access-Control-Request-Method", "POST");
    expect(bad.headers["access-control-allow-origin"]).toBeUndefined();
  });
});

describe("authentication and permissions", () => {
  it("rejects CRM calls without an identity", async () => {
    const res = await request(app).get("/v1/leads");
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("unauthorized");
  });

  it("rejects an unknown demo identity", async () => {
    const res = await request(app).get("/v1/me").set(DEMO_HEADER, "00000000-0000-4000-8000-000000000999");
    expect(res.status).toBe(401);
  });

  it("returns the caller's identity", async () => {
    const res = await request(app).get("/v1/me").set(as(sales));
    expect(res.status).toBe(200);
    expect(res.body.data.member).toMatchObject({ id: sales.id, role: "sales" });
  });

  it("keeps payments admin-only", async () => {
    expect((await request(app).get("/v1/payments").set(as(admin))).status).toBe(200);
    expect((await request(app).get("/v1/payments").set(as(sales))).status).toBe(403);
    expect((await request(app).get("/v1/payments").set(as(operations))).status).toBe(403);
  });

  it("keeps proposals and lead export away from operations", async () => {
    expect((await request(app).get("/v1/proposals").set(as(operations))).status).toBe(403);
    expect((await request(app).get("/v1/leads/export.csv").set(as(operations))).status).toBe(403);
    const csv = await request(app).get("/v1/leads/export.csv").set(as(sales));
    expect(csv.status).toBe(200);
    expect(csv.headers["content-type"]).toContain("text/csv");
  });

  it("restricts team management to admins", async () => {
    expect((await request(app).get("/v1/team/members").set(as(sales))).status).toBe(403);
    expect((await request(app).get("/v1/team/members").set(as(admin))).status).toBe(200);
  });
});

describe("CRM writes", () => {
  it("validates input and returns field errors", async () => {
    const res = await request(app).post("/v1/leads").set(as(sales)).send({ full_name: "", email: "not-an-email" });
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe("validation_error");
    expect(Object.keys(res.body.error.fields)).toContain("email");
  });

  it("creates, reads, updates and annotates a lead", async () => {
    const email = `lead-${Date.now()}@example.com`;
    const created = await request(app)
      .post("/v1/leads")
      .set(as(sales))
      .send({ full_name: "Test Lead", email, source: "website", status: "new" });
    expect(created.status).toBe(201);
    const id = created.body.data.lead.id as string;

    const updated = await request(app).patch(`/v1/leads/${id}`).set(as(sales)).send({ status: "contacted" });
    expect(updated.status).toBe(200);
    expect(updated.body.data.lead.status).toBe("contacted");

    const note = await request(app).post(`/v1/leads/${id}/notes`).set(as(sales)).send({ body: "Called, interested in a demo.", kind: "call" });
    expect(note.status).toBe(201);

    const detail = await request(app).get(`/v1/leads/${id}`).set(as(sales));
    expect(detail.status).toBe(200);
    expect(detail.body.data.lead.email).toBe(email);
    expect(detail.body.data.notes.length).toBeGreaterThan(0);
  });

  it("rejects malformed ids", async () => {
    const res = await request(app).get("/v1/leads/not-a-uuid").set(as(admin));
    expect(res.status).toBe(422);
  });

  it("rejects malformed JSON bodies", async () => {
    const res = await request(app).post("/v1/leads").set(as(admin)).set("Content-Type", "application/json").send("{bad json");
    expect(res.status).toBe(400);
  });
});

describe("public forms", () => {
  const contact = {
    fullName: "Jane Doe",
    email: "jane@example.com",
    message: "We would like to discuss a new customer portal for our team.",
    category: "new-project",
    privacyAccepted: true,
    elapsedMs: 10_000,
  };

  it("rejects submissions sent faster than a person could type", async () => {
    const res = await request(app).post("/v1/contact").send({ ...contact, elapsedMs: 300 });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("spam_check_failed");
  });

  it("returns field errors for an invalid enquiry", async () => {
    const res = await request(app).post("/v1/quote").send({ fullName: " ", email: "invalid", message: " " });
    expect(res.status).toBe(422);
    expect(res.body.error.fields).toMatchObject({
      fullName: "Your name is required.",
      email: "Enter a valid email address.",
      message: "A message is required.",
    });
  });

  it("persists concurrent short enquiries and links them to one CRM lead without email credentials", async () => {
    const email = "enquiry@example.test";
    const contactDetails = { fullName: "  Ana García  ", email };
    const submissions = await Promise.all([
      request(app).post("/v1/quote").send({ ...contactDetails, message: " A new app. " }),
      request(app).post("/v1/quote").send({ ...contactDetails, phone: "+44 20 7946 0000", company: "Example", message: "An update." }),
    ]);
    for (const res of submissions) {
      expect(res.status).toBe(201);
      expect(res.body.data).toMatchObject({ reference: expect.stringMatching(/^[A-F0-9]{8}$/), mode: "development" });
    }

    await expect.poll(async () => {
      const res = await request(app).get("/v1/enquiries").query({ type: "quote", q: email }).set(as(sales));
      return res.body.data.enquiries;
    }).toEqual(expect.arrayContaining([
      expect.objectContaining({
        full_name: "Ana García", message: "A new app.", company: null, phone: null, services: [],
        source_page: "/get-quote", privacy_accepted_at: null,
        confirmation_email_status: "skipped", notification_email_status: "skipped",
      }),
      expect.objectContaining({
        full_name: "Ana García", message: "An update.", company: "Example", phone: "+44 20 7946 0000",
        confirmation_email_status: "skipped", notification_email_status: "skipped",
      }),
    ]));

    const res = await request(app).get("/v1/enquiries").query({ type: "quote", q: email }).set(as(sales));
    const [first, second] = res.body.data.enquiries;
    expect(first.lead_id).toMatch(/^[a-f0-9-]{36}$/);
    expect(first.lead_id).toBe(second.lead_id);
  });

  it("still accepts the legacy quote payload", async () => {
    const res = await request(app).post("/v1/quote").send({
      fullName: "Legacy Buyer",
      email: "legacy@example.test",
      country: "United Kingdom",
      services: ["web-application-development"],
      budget: "5k-10k",
      timeline: "1-3-months",
      description: "We would like a portal for customer enquiries.",
      preferredContact: "email",
      privacyAccepted: true,
    });
    expect(res.status).toBe(201);
  });

  it("still accepts the legacy contact payload", async () => {
    const res = await request(app).post("/v1/contact").send(contact);
    expect(res.status).toBe(201);
  });

  it("requires a JSON body", async () => {
    const res = await request(app).post("/v1/newsletter").set("Content-Type", "text/plain").send("hello");
    expect(res.status).toBe(400);
  });

  it("subscribes to the newsletter in development", async () => {
    const res = await request(app).post("/v1/newsletter").send({ email: `n-${Date.now()}@example.com`, source: "footer", elapsedMs: 5000 });
    expect(res.status).toBe(201);
  });
});

describe("internal endpoints", () => {
  it("rate-limits sign-in attempts", async () => {
    const send = () => request(app).post("/internal/rate-limit").send({ bucket: "login", ip: "203.0.113.9", windowSeconds: 60, max: 2 });
    expect((await send()).body.data.allowed).toBe(true);
    expect((await send()).body.data.allowed).toBe(true);
    expect((await send()).body.data.allowed).toBe(false);
  });
});
