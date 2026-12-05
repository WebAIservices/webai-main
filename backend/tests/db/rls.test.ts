import type { PGlite, Transaction } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { asAnon, asService, asUser, createAuthUser, createTeamMember, createTestDatabase } from "./pglite-harness";

let db: PGlite;
let admin: string;
let sales: string;
let ops: string;
let stranger: string;
let leadId: string;
let clientId: string;
let projectId: string;

const count = async (tx: Transaction, sql: string, params: unknown[] = []) =>
  Number((await tx.query<{ n: number }>(`select count(*)::int as n from (${sql}) q`, params)).rows[0]!.n);

async function expectDenied(promise: Promise<unknown>) {
  await expect(promise).rejects.toThrow(/permission denied|row-level security|only administrators|append-only/i);
}

beforeAll(async () => {
  db = await createTestDatabase();
  admin = await createTeamMember(db, "admin@example.test", "admin");
  sales = await createTeamMember(db, "sales@example.test", "sales");
  ops = await createTeamMember(db, "ops@example.test", "operations");
  stranger = await createAuthUser(db, "stranger@example.test", "Not Invited");

  // Fixtures as superuser (bypasses RLS like a migration/seed would).
  clientId = (await db.query<{ id: string }>(
    "insert into public.clients (name, company) values ('Client A', 'Acme') returning id",
  )).rows[0]!.id;
  leadId = (await db.query<{ id: string }>(
    "insert into public.leads (full_name, email, source) values ('Lead One', 'lead1@example.test', 'referral') returning id",
  )).rows[0]!.id;
  projectId = (await db.query<{ id: string }>(
    "insert into public.projects (client_id, name) values ($1, 'Project X') returning id",
    [clientId],
  )).rows[0]!.id;
  await db.query(
    "insert into public.payments (project_id, client_id, amount, status) values ($1, $2, 1000, 'paid')",
    [projectId, clientId],
  );
}, 60_000);

describe("migrations & invitations", () => {
  it("assigns roles only from invitations", async () => {
    const rows = (await db.query<{ email: string; role: string | null; is_active: boolean }>(
      "select email, role, is_active from public.profiles order by email",
    )).rows;
    expect(rows).toEqual([
      { email: "admin@example.test", role: "admin", is_active: true },
      { email: "ops@example.test", role: "operations", is_active: true },
      { email: "sales@example.test", role: "sales", is_active: true },
      { email: "stranger@example.test", role: null, is_active: false },
    ]);
    const accepted = await db.query("select 1 from public.team_invitations where accepted_at is not null");
    expect(accepted.rows).toHaveLength(3);
  });

  it("applies the development seed on a fresh database", async () => {
    const fresh = await createTestDatabase();
    await fresh.exec(readFileSync(path.resolve(__dirname, "../../../supabase/seed.sql"), "utf8"));
    const n = (await fresh.query<{ n: number }>("select count(*)::int n from public.leads")).rows[0]!.n;
    expect(n).toBe(4);
    await fresh.close();
  });

  it("ignores a role smuggled in user metadata", async () => {
    const id = (await db.query<{ id: string }>(
      `insert into auth.users (email, raw_user_meta_data) values ('sneaky@example.test', '{"role":"admin"}') returning id`,
    )).rows[0]!.id;
    const p = (await db.query<{ role: string | null }>("select role from public.profiles where id = $1", [id])).rows[0]!;
    expect(p.role).toBeNull();
  });
});

describe("uninvited and anonymous access", () => {
  it("uninvited user sees nothing", async () => {
    await asUser(db, stranger, async (tx) => {
      expect(await count(tx, "select * from public.leads")).toBe(0);
      expect(await count(tx, "select * from public.clients")).toBe(0);
      expect(await count(tx, "select * from public.profiles")).toBe(0);
    });
    await expectDenied(
      asUser(db, stranger, (tx) => tx.query("insert into public.leads (full_name, email) values ('x', 'x@example.test')")),
    );
  });

  it("anon cannot read or write any table", async () => {
    const tables = [
      "profiles", "team_invitations", "clients", "leads", "enquiries", "lead_notes", "lead_activities",
      "follow_ups", "projects", "project_members", "milestones", "tasks", "meetings", "proposals",
      "payments", "newsletter_subscribers", "job_applications", "audit_logs", "rate_limits",
    ];
    for (const t of tables) {
      await expectDenied(asAnon(db, (tx) => tx.query(`select * from public.${t}`)));
    }
    await expectDenied(
      asAnon(db, (tx) => tx.query("insert into public.enquiries (type, full_name, email) values ('contact','a','a@example.test')")),
    );
    await expectDenied(
      asAnon(db, (tx) => tx.query("insert into public.newsletter_subscribers (email) values ('a@example.test')")),
    );
  });

  it("anon and authenticated cannot execute service-role functions", async () => {
    await expectDenied(asAnon(db, (tx) => tx.query(`select public.create_enquiry_with_lead('{"email":"a@example.test","full_name":"A"}')`)));
    await expectDenied(asAnon(db, (tx) => tx.query("select public.hit_rate_limit('k', 60, 5)")));
    await expectDenied(asUser(db, sales, (tx) => tx.query(`select public.create_enquiry_with_lead('{"email":"a@example.test","full_name":"A"}')`)));
    await expectDenied(asUser(db, admin, (tx) => tx.query("select public.hit_rate_limit('k', 60, 5)")));
  });
});

describe("admin", () => {
  it("has full access including payments and audit logs", async () => {
    await asUser(db, admin, async (tx) => {
      expect(await count(tx, "select * from public.payments")).toBe(1);
      expect(await count(tx, "select * from public.audit_logs")).toBeGreaterThan(0);
      await tx.query("update public.leads set status = 'contacted' where id = $1", [leadId]);
      await tx.query("insert into public.team_invitations (email, role) values ('new@example.test', 'sales')");
      const stats = (await tx.query<{ s: Record<string, unknown> }>("select public.dashboard_stats() as s")).rows[0]!.s;
      expect(Number(stats.recorded_revenue)).toBe(1000);
    });
  });

  it("can change another member's role", async () => {
    await asUser(db, admin, (tx) => tx.query("update public.profiles set role = 'sales' where id = $1", [stranger]));
    const p = (await db.query<{ role: string }>("select role from public.profiles where id = $1", [stranger])).rows[0]!;
    expect(p.role).toBe("sales");
    await db.query("update public.profiles set role = null where id = $1", [stranger]);
  });
});

describe("sales", () => {
  it("reads and updates leads, adds notes, cannot delete leads", async () => {
    await asUser(db, sales, async (tx) => {
      expect(await count(tx, "select * from public.leads")).toBeGreaterThan(0);
      await tx.query("update public.leads set status = 'interested', assigned_to = $2 where id = $1", [leadId, sales]);
      await tx.query("insert into public.lead_notes (lead_id, author_id, kind, body) values ($1, $2, 'call', 'Discussed scope')", [leadId, sales]);
      const del = await tx.query("delete from public.leads where id = $1 returning id", [leadId]);
      expect(del.rows).toHaveLength(0);
    });
  });

  it("manages follow-ups, meetings and proposals", async () => {
    await asUser(db, sales, async (tx) => {
      await tx.query("insert into public.follow_ups (lead_id, assigned_to, due_at, next_action) values ($1, $2, now() + interval '1 day', 'Send proposal')", [leadId, sales]);
      await tx.query("insert into public.meetings (lead_id, title, starts_at, organizer_id) values ($1, 'Discovery', now() + interval '2 days', $2)", [leadId, sales]);
      await tx.query("insert into public.proposals (lead_id, title, amount, status, created_by) values ($1, 'Website rebuild', 5000, 'sent', $2)", [leadId, sales]);
      expect(await count(tx, "select * from public.proposals")).toBe(1);
      const stats = (await tx.query<{ s: Record<string, unknown> }>("select public.dashboard_stats() as s")).rows[0]!.s;
      expect(stats.recorded_revenue).toBeNull();
      expect(stats.proposals_sent).toBe(1);
    });
  });

  it("cannot see payments or audit logs, cannot change roles", async () => {
    await asUser(db, sales, async (tx) => {
      expect(await count(tx, "select * from public.payments")).toBe(0);
      expect(await count(tx, "select * from public.audit_logs")).toBe(0);
    });
    await expectDenied(asUser(db, sales, (tx) => tx.query("update public.profiles set role = 'admin' where id = $1", [sales])));
    await expectDenied(asUser(db, sales, (tx) => tx.query("insert into public.payments (amount) values (10)")));
    // may update own non-privileged fields
    await asUser(db, sales, (tx) => tx.query("update public.profiles set full_name = 'Sales Person' where id = $1", [sales]));
  });
});

describe("operations", () => {
  it("inserts leads and only sees leads they created or are assigned", async () => {
    await asUser(db, ops, async (tx) => {
      await tx.query("insert into public.leads (full_name, email, source, created_by) values ('Researched', 'r@example.test', 'linkedin', $1)", [ops]);
      const visible = (await tx.query<{ email: string }>("select email from public.leads")).rows.map((r) => r.email);
      expect(visible).toEqual(["r@example.test"]);
      const upd = await tx.query("update public.leads set status = 'contacted' where id = $1 returning id", [leadId]);
      expect(upd.rows).toHaveLength(0);
    });
    await expectDenied(
      asUser(db, ops, (tx) => tx.query("insert into public.leads (full_name, email, created_by) values ('x','x@example.test', $1)", [sales])),
    );
  });

  it("manages tasks, cannot read payments or proposals, cannot change own role", async () => {
    await asUser(db, ops, async (tx) => {
      await tx.query("insert into public.tasks (project_id, title, assigned_to, created_by) values ($1, 'QA pass', $2, $2)", [projectId, ops]);
      await tx.query("update public.tasks set status = 'done' where title = 'QA pass'");
      expect(await count(tx, "select * from public.tasks")).toBe(1);
      expect(await count(tx, "select * from public.payments")).toBe(0);
      expect(await count(tx, "select * from public.proposals")).toBe(0);
      await tx.query("update public.projects set status = 'in_progress' where id = $1", [projectId]);
    });
    await expectDenied(asUser(db, ops, (tx) => tx.query("update public.profiles set role = 'admin' where id = $1", [ops])));
    await expectDenied(asUser(db, ops, (tx) => tx.query("insert into public.proposals (title) values ('x')")));
  });
});

describe("audit logs", () => {
  it("are append-only for everyone", async () => {
    await expectDenied(asUser(db, admin, (tx) => tx.query("delete from public.audit_logs")));
    await expectDenied(asUser(db, admin, (tx) => tx.query("update public.audit_logs set action = 'INSERT'")));
    await expectDenied(asService(db, (tx) => tx.query("delete from public.audit_logs")));
  });

  it("records role changes with the actor", async () => {
    const rows = (await db.query<{ actor_id: string; changed_columns: string[] }>(
      "select actor_id, changed_columns from public.audit_logs where table_name = 'profiles' order by id",
    )).rows;
    expect(rows[0]).toMatchObject({ actor_id: admin, changed_columns: ["role"] });
  });
});

describe("service-role functions", () => {
  it("create_enquiry_with_lead creates then dedupes leads by email", async () => {
    const payload = (email: string) =>
      JSON.stringify({ type: "quote", full_name: "Jane Buyer", email, services: ["web-development"], privacy_accepted: true });
    const first = await asService(db, async (tx) =>
      (await tx.query<{ r: { lead_id: string; lead_created: boolean } }>("select public.create_enquiry_with_lead($1) as r", [payload("Jane@Example.test")])).rows[0]!.r,
    );
    const second = await asService(db, async (tx) =>
      (await tx.query<{ r: { lead_id: string; lead_created: boolean } }>("select public.create_enquiry_with_lead($1) as r", [payload("jane@example.test")])).rows[0]!.r,
    );
    expect(first.lead_created).toBe(true);
    expect(second.lead_created).toBe(false);
    expect(second.lead_id).toBe(first.lead_id);
    const n = (await db.query<{ n: number }>("select count(*)::int n from public.enquiries where lead_id = $1", [first.lead_id])).rows[0]!.n;
    expect(n).toBe(2);
    const services = (await db.query<{ services: string[] }>("select services from public.enquiries limit 1")).rows[0]!.services;
    expect(services).toEqual(["web-development"]);
  });

  it("hit_rate_limit enforces the limit", async () => {
    const results: boolean[] = [];
    for (let i = 0; i < 4; i++) {
      results.push(await asService(db, async (tx) =>
        (await tx.query<{ ok: boolean }>("select public.hit_rate_limit('quote:ip1', 60, 3) as ok")).rows[0]!.ok,
      ));
    }
    expect(results).toEqual([true, true, true, false]);
  });

  it("stores a simplified enquiry and links it to the existing CRM lead", async () => {
    const email = "simplified@example.test";
    const { rows: [lead] } = await db.query<{ id: string }>(
      "insert into public.leads (full_name, email) values ('Existing buyer', $1) returning id", [email],
    );
    const payload = JSON.stringify({
      type: "quote", full_name: "Jane Buyer", email, message: "A website refresh.",
    });
    const saved = await asService(db, async (tx) =>
      (await tx.query<{ r: { enquiry_id: string; lead_id: string; lead_created: boolean } }>(
        "select public.create_enquiry_with_lead($1) as r", [payload],
      )).rows[0]!.r,
    );
    const { rows: [enquiry] } = await db.query(
      "select type, message, phone, company, services, budget, timeline, privacy_accepted_at, lead_id from public.enquiries where id = $1",
      [saved.enquiry_id],
    );
    expect(saved.lead_created).toBe(false);
    expect(saved.lead_id).toBe(lead!.id);
    expect(enquiry).toEqual({
      type: "quote", message: "A website refresh.", phone: null, company: null, services: [],
      budget: null, timeline: null, privacy_accepted_at: null, lead_id: saved.lead_id,
    });
    const { rows } = await db.query(
      "select type from public.lead_activities where lead_id = $1 and details ->> 'enquiry_id' = $2",
      [saved.lead_id, saved.enquiry_id],
    );
    expect(rows).toEqual([{ type: "enquiry_received" }]);
  });
});
