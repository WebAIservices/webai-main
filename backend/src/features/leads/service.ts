import { can } from "@agency/shared/lib/auth/permissions";
import { parseCsv, toCsv } from "@/lib/csv";
import type { Crm } from "@/features/crm/context";
import { leadInputSchema, leadUpdateSchema, noteSchema, type LeadFilters } from "@agency/shared/features/leads/schemas";
import type { DashboardStats, LeadRow, LeadStatus } from "@agency/shared/types/database";

/**
 * Operations members only see leads they created or were assigned. RLS
 * enforces this in Postgres; the same rule is applied here so demo mode and
 * the UI behave identically.
 */
function scopeForMember(crm: Crm, rows: LeadRow[]): LeadRow[] {
  if (can(crm.member.role, "leads:read-all")) return rows;
  return rows.filter((l) => l.created_by === crm.member.id || l.assigned_to === crm.member.id);
}

export async function listLeads(crm: Crm, filters: LeadFilters = {}) {
  const rows = await crm.db.leads.list({
    where: {
      status: filters.status,
      source: filters.source,
      country: filters.country || undefined,
      industry: filters.industry || undefined,
      assigned_to: filters.assigned === "unassigned" ? null : filters.assigned || undefined,
    },
    search: filters.q ? { columns: ["full_name", "email", "company"], term: filters.q } : undefined,
    order: { column: "created_at", ascending: false },
    limit: 1000,
  });
  return scopeForMember(crm, rows);
}

export async function getLead(crm: Crm, id: string) {
  const lead = await crm.db.leads.get(id);
  if (!lead || scopeForMember(crm, [lead]).length === 0) return null;
  return lead;
}

export async function getLeadDetail(crm: Crm, id: string) {
  const lead = await getLead(crm, id);
  if (!lead) return null;
  const [notes, activities, followUps, meetings, proposals, enquiries] = await Promise.all([
    crm.db.notes.list({ where: { lead_id: id }, order: { column: "created_at" } }),
    crm.db.activities.list({ where: { lead_id: id }, order: { column: "created_at" }, limit: 50 }),
    crm.db.followUps.list({ where: { lead_id: id }, order: { column: "due_at", ascending: true } }),
    can(crm.member.role, "meetings:read") ? crm.db.meetings.list({ where: { lead_id: id }, order: { column: "starts_at" } }) : [],
    can(crm.member.role, "proposals:read") ? crm.db.proposals.list({ where: { lead_id: id }, order: { column: "created_at" } }) : [],
    crm.db.enquiries.list({ where: { lead_id: id }, order: { column: "created_at" } }),
  ]);
  return { lead, notes, activities, followUps, meetings, proposals, enquiries };
}

async function logActivity(crm: Crm, leadId: string, type: string, details: Record<string, unknown>) {
  try {
    await crm.db.activities.insert({ lead_id: leadId, actor_id: crm.member.id, type, details: details as never });
  } catch (error) {
    // Activity logging must never block the main change.
    console.error("[leads] activity log failed", error);
  }
}

export async function createLead(crm: Crm, input: unknown) {
  const data = leadInputSchema.parse(input);
  const assigned = can(crm.member.role, "leads:assign") ? (data.assigned_to ?? null) : crm.member.id;
  const lead = await crm.db.leads.insert({
    ...data,
    email: data.email,
    estimated_value: data.estimated_value ?? null,
    assigned_to: assigned,
    created_by: crm.member.id,
    tags: [],
  } as Partial<LeadRow>);
  await logActivity(crm, lead.id, "created", { source: lead.source });
  return lead;
}

export async function updateLead(crm: Crm, id: string, input: unknown) {
  const existing = await getLead(crm, id);
  if (!existing) throw new Error("Lead not found");
  const patch = leadUpdateSchema.parse(input) as Partial<LeadRow>;
  if (patch.assigned_to !== undefined && !can(crm.member.role, "leads:assign")) delete patch.assigned_to;
  if (patch.status && patch.status !== existing.status && patch.status !== "new" && !existing.last_contacted_at) {
    patch.last_contacted_at = new Date().toISOString();
  }
  const updated = await crm.db.leads.update(id, patch);
  if (patch.status && patch.status !== existing.status) await logActivity(crm, id, "status_changed", { from: existing.status, to: patch.status });
  if (patch.assigned_to !== undefined && patch.assigned_to !== existing.assigned_to) {
    await logActivity(crm, id, "assigned", { from: existing.assigned_to, to: patch.assigned_to });
  }
  return updated;
}

export async function addNote(crm: Crm, leadId: string, input: unknown) {
  const lead = await getLead(crm, leadId);
  if (!lead) throw new Error("Lead not found");
  const data = noteSchema.parse(input);
  const note = await crm.db.notes.insert({ lead_id: leadId, author_id: crm.member.id, kind: data.kind, body: data.body, call_outcome: data.call_outcome ?? null });
  if (data.kind !== "note") await crm.db.leads.update(leadId, { last_contacted_at: new Date().toISOString() });
  await logActivity(crm, leadId, `${data.kind}_logged`, {});
  return note;
}

/* ------------------------------------------------------------------ */
/* CSV import / export                                                 */
/* ------------------------------------------------------------------ */

const importColumns: Record<string, keyof LeadRow> = {
  name: "full_name",
  "full name": "full_name",
  full_name: "full_name",
  email: "email",
  company: "company",
  phone: "phone",
  country: "country",
  industry: "industry",
  website: "website_url",
  website_url: "website_url",
  source: "source",
  status: "status",
  value: "estimated_value",
  estimated_value: "estimated_value",
  currency: "currency",
};

export const MAX_IMPORT_ROWS = 1000;

export async function importLeads(crm: Crm, csvText: string) {
  const rows = parseCsv(csvText);
  if (rows.length < 2) return { imported: 0, errors: ["The file has no data rows."] };
  const header = rows[0]!.map((h) => importColumns[h.trim().toLowerCase()]);
  if (!header.includes("full_name") || !header.includes("email")) {
    return { imported: 0, errors: ["The header row must include at least “name” and “email” columns."] };
  }
  const dataRows = rows.slice(1, MAX_IMPORT_ROWS + 1);
  const valid: Partial<LeadRow>[] = [];
  const errors: string[] = [];
  const existing = new Set((await crm.db.leads.list({ limit: 5000 })).map((l) => l.email.toLowerCase()));

  dataRows.forEach((cells, i) => {
    const record: Record<string, string> = {};
    header.forEach((key, c) => {
      if (key) record[key] = (cells[c] ?? "").trim();
    });
    const parsed = leadInputSchema.safeParse({ ...record, source: record.source || "other", status: record.status || "new" });
    if (!parsed.success) {
      errors.push(`Row ${i + 2}: ${parsed.error.issues[0]?.message ?? "invalid"}`);
      return;
    }
    if (existing.has(parsed.data.email)) {
      errors.push(`Row ${i + 2}: ${parsed.data.email} already exists — skipped.`);
      return;
    }
    existing.add(parsed.data.email);
    valid.push({ ...parsed.data, estimated_value: parsed.data.estimated_value ?? null, created_by: crm.member.id, assigned_to: crm.member.role === "operations" ? crm.member.id : null, tags: ["imported"] } as Partial<LeadRow>);
  });

  const imported = valid.length ? await crm.db.leads.insertMany(valid) : 0;
  if (rows.length - 1 > MAX_IMPORT_ROWS) errors.push(`Only the first ${MAX_IMPORT_ROWS} rows were processed.`);
  return { imported, errors: errors.slice(0, 50) };
}

export async function exportLeadsCsv(crm: Crm, filters: LeadFilters) {
  const leads = await listLeads(crm, filters);
  return toCsv(
    ["Name", "Email", "Company", "Phone", "Country", "Industry", "Source", "Status", "Estimated value", "Currency", "Created"],
    leads.map((l) => [l.full_name, l.email, l.company, l.phone, l.country, l.industry, l.source, l.status, l.estimated_value, l.currency, l.created_at]),
  );
}

/* ------------------------------------------------------------------ */
/* Dashboard statistics                                                */
/* ------------------------------------------------------------------ */

export async function dashboardStats(crm: Crm): Promise<DashboardStats> {
  if (crm.mode === "supabase") {
    // dashboard_stats() runs with the caller's permissions (RLS applies).
    const { getServerClient } = await import("@/lib/supabase/server");
    const supabase = await getServerClient();
    const { data, error } = await supabase.rpc("dashboard_stats");
    if (!error && data) return data;
    console.error("[stats] rpc failed, computing from rows", error?.message);
  }

  const now = new Date().toISOString();
  const weekAgo = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const [leads, followUps, meetings, proposals, projects, enquiries, payments] = await Promise.all([
    listLeads(crm),
    crm.db.followUps.list({ where: { status: "pending" } }),
    can(crm.member.role, "meetings:read") ? crm.db.meetings.list({ where: { status: "scheduled" } }) : [],
    can(crm.member.role, "proposals:read") ? crm.db.proposals.list({ where: { status: "sent" } }) : [],
    crm.db.projects.list({ where: { status: "in_progress" } }),
    crm.db.enquiries.list({ range: { column: "created_at", gte: weekAgo } }),
    can(crm.member.role, "payments:read") ? crm.db.payments.list() : null,
  ]);
  const count = (status: LeadStatus) => leads.filter((l) => l.status === status).length;
  const visibleFollowUps = can(crm.member.role, "leads:read-all") ? followUps : followUps.filter((f) => f.assigned_to === crm.member.id);
  const pipeline: Partial<Record<LeadStatus, number>> = {};
  for (const l of leads) pipeline[l.status] = (pipeline[l.status] ?? 0) + 1;

  return {
    total_leads: leads.length,
    new_enquiries: enquiries.length,
    contacted_leads: count("contacted"),
    interested_leads: count("interested"),
    upcoming_follow_ups: visibleFollowUps.filter((f) => f.due_at >= now).length,
    overdue_follow_ups: visibleFollowUps.filter((f) => f.due_at < now).length,
    scheduled_meetings: meetings.filter((m) => m.starts_at >= now).length,
    proposals_sent: proposals.length,
    deals_won: count("won"),
    deals_lost: count("lost"),
    active_projects: projects.length,
    recorded_revenue: payments ? payments.filter((p) => p.status === "paid").reduce((s, p) => s + Number(p.amount), 0) : null,
    outstanding_payments: payments
      ? payments.filter((p) => ["pending", "partially_paid", "overdue"].includes(p.status)).reduce((s, p) => s + Number(p.amount), 0)
      : null,
    pipeline_by_status: pipeline,
  };
}
