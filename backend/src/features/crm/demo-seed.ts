
/**
 * DEVELOPMENT-ONLY fictional data for the CRM demo mode. None of these
 * people or companies are real, and this module is never used when Supabase
 * is configured or in a production build.
 */

const ADMIN = "00000000-0000-4000-8000-000000000001";
const SALES = "00000000-0000-4000-8000-000000000002";
const OPS = "00000000-0000-4000-8000-000000000003";

const day = 86_400_000;
const iso = (offsetDays: number, hour = 10) => {
  const d = new Date(Date.now() + offsetDays * day);
  d.setUTCHours(hour, 0, 0, 0);
  return d.toISOString();
};
const date = (offsetDays: number) => iso(offsetDays).slice(0, 10);
const id = (prefix: string, n: number) => `${prefix}0000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

export function demoSeed(): Record<string, Record<string, unknown>[]> {
  const leads = [
    { n: 1, full_name: "Maya Hartley", company: "Brightline Dental Group", country: "United Kingdom", industry: "healthcare", source: "website", status: "new", estimated_value: 18000, assigned_to: null, created_by: null, d: -1 },
    { n: 2, full_name: "Jonas Weber", company: "Kessler Bau GmbH", country: "Germany", industry: "construction", source: "referral", status: "contacted", estimated_value: 32000, assigned_to: SALES, created_by: SALES, d: -6 },
    { n: 3, full_name: "Priya Raman", company: "Harbour Lane Realty", country: "Singapore", industry: "real-estate", source: "linkedin", status: "interested", estimated_value: 24000, assigned_to: SALES, created_by: OPS, d: -9 },
    { n: 4, full_name: "Daniel Okafor", company: "Fieldstone Logistics", country: "United States", industry: "logistics-transportation", source: "cold_outreach", status: "meeting_scheduled", estimated_value: 45000, assigned_to: SALES, created_by: OPS, d: -12 },
    { n: 5, full_name: "Sara Lindqvist", company: "Nordvik Fitness", country: "Sweden", industry: "fitness-wellness", source: "website", status: "requirements_collected", estimated_value: 15000, assigned_to: SALES, created_by: null, d: -15 },
    { n: 6, full_name: "Omar Haddad", company: "Saffron Table Restaurants", country: "United Arab Emirates", industry: "restaurants-food", source: "website", status: "proposal_sent", estimated_value: 28000, assigned_to: SALES, created_by: null, d: -20 },
    { n: 7, full_name: "Chloe Martin", company: "Atelier Verre", country: "France", industry: "ecommerce-retail", source: "referral", status: "negotiation", estimated_value: 38000, assigned_to: ADMIN, created_by: SALES, d: -25 },
    { n: 8, full_name: "Liam O'Connor", company: "Greenway Tutors", country: "Ireland", industry: "education", source: "website", status: "won", estimated_value: 21000, assigned_to: SALES, created_by: null, d: -40 },
    { n: 9, full_name: "Hannah Brooks", company: "Peak Ledger", country: "Australia", industry: "finance-fintech", source: "linkedin", status: "lost", estimated_value: 60000, assigned_to: SALES, created_by: OPS, d: -35 },
    { n: 10, full_name: "Ethan Clarke", company: "Northbridge Advisory", country: "Canada", industry: "professional-services", source: "cold_outreach", status: "follow_up_later", estimated_value: 12000, assigned_to: OPS, created_by: OPS, d: -18 },
    { n: 11, full_name: "Aisha Rahman", company: "Medina Travel Co", country: "United Arab Emirates", industry: "travel-hospitality", source: "upwork", status: "contacted", estimated_value: 9000, assigned_to: OPS, created_by: OPS, d: -4 },
    { n: 12, full_name: "Tom Becker", company: "Becker Motors", country: "United States", industry: "automotive", source: "website", status: "new", estimated_value: null, assigned_to: null, created_by: null, d: 0 },
  ].map((l) => ({
    id: id("1", l.n),
    full_name: l.full_name,
    email: `${l.full_name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`,
    company: l.company,
    phone: null,
    country: l.country,
    industry: l.industry,
    website_url: null,
    source: l.source,
    status: l.status,
    estimated_value: l.estimated_value,
    currency: "USD",
    assigned_to: l.assigned_to,
    created_by: l.created_by,
    client_id: l.n === 8 ? id("3", 1) : l.n === 7 ? id("3", 2) : null,
    last_contacted_at: l.status === "new" ? null : iso(l.d + 2),
    next_follow_up_at: ["won", "lost"].includes(l.status) ? null : iso(l.n % 3 === 0 ? -1 : (l.n % 5) + 1),
    lost_reason: l.status === "lost" ? "Chose an in-house build" : null,
    tags: l.source === "website" ? ["inbound"] : [],
    created_at: iso(l.d, 9),
    updated_at: iso(Math.min(0, l.d + 3), 9),
  }));

  const notes = [
    { lead: 2, author: SALES, kind: "call", body: "Intro call. Wants a site-diary app for 3 active projects; offline use on site is essential.", outcome: "Interested — send examples", d: -5 },
    { lead: 3, author: SALES, kind: "email", body: "Sent overview of listing-portal options and indicative timeline.", outcome: null, d: -7 },
    { lead: 4, author: SALES, kind: "meeting", body: "Discovery call booked; they will bring their ops lead.", outcome: null, d: -3 },
    { lead: 6, author: SALES, kind: "note", body: "Proposal sent for online ordering + kitchen display. Decision expected next week.", outcome: null, d: -2 },
    { lead: 7, author: ADMIN, kind: "call", body: "Negotiating phase 1 scope down to catalogue + checkout; payments integration in phase 2.", outcome: "Revised estimate requested", d: -1 },
  ].map((n, i) => ({
    id: id("2", i + 1),
    lead_id: id("1", n.lead),
    author_id: n.author,
    kind: n.kind,
    body: n.body,
    call_outcome: n.outcome,
    created_at: iso(n.d, 14),
    updated_at: iso(n.d, 14),
  }));

  const activities = leads.flatMap((l, i) => [
    { id: id("9", i * 2 + 1), lead_id: l.id, actor_id: l.created_by, type: "created", details: { source: l.source }, created_at: l.created_at },
    ...(l.status !== "new"
      ? [{ id: id("9", i * 2 + 2), lead_id: l.id, actor_id: l.assigned_to, type: "status_changed", details: { to: l.status }, created_at: l.updated_at }]
      : []),
  ]);

  const clients = [
    { id: id("3", 1), name: "Liam O'Connor", company: "Greenway Tutors", email: "liam.o.connor@example.com", phone: null, country: "Ireland", industry: "education", website_url: null, notes: "Signed fixed-price build of a tutoring booking platform.", owner_id: SALES, lead_id: id("1", 8), created_at: iso(-30), updated_at: iso(-30) },
    { id: id("3", 2), name: "Chloe Martin", company: "Atelier Verre", email: "chloe.martin@example.com", phone: null, country: "France", industry: "ecommerce-retail", website_url: null, notes: "Phase 1 storefront under negotiation.", owner_id: ADMIN, lead_id: id("1", 7), created_at: iso(-10), updated_at: iso(-10) },
  ];

  const projects = [
    { id: id("4", 1), client_id: id("3", 1), name: "Greenway booking platform", description: "Tutor scheduling, payments and parent portal.", status: "in_progress", start_date: date(-25), deadline: date(35), budget: 21000, currency: "USD", deployment_url: null, repository_url: null, internal_notes: "Staging deployed; parent portal in progress.", created_at: iso(-25), updated_at: iso(-2) },
    { id: id("4", 2), client_id: id("3", 2), name: "Atelier Verre storefront", description: "Headless catalogue and checkout.", status: "planning", start_date: date(7), deadline: date(70), budget: 38000, currency: "USD", deployment_url: null, repository_url: null, internal_notes: null, created_at: iso(-8), updated_at: iso(-8) },
  ];

  const milestones = [
    { id: id("5", 1), project_id: id("4", 1), title: "Discovery & architecture", due_date: date(-18), amount: 4200, completed_at: iso(-18), sort_order: 1 },
    { id: id("5", 2), project_id: id("4", 1), title: "Booking & payments", due_date: date(5), amount: 8400, completed_at: null, sort_order: 2 },
    { id: id("5", 3), project_id: id("4", 1), title: "Parent portal & launch", due_date: date(35), amount: 8400, completed_at: null, sort_order: 3 },
  ].map((m) => ({ ...m, created_at: iso(-25), updated_at: iso(-2) }));

  const tasks = [
    { n: 1, project: 1, title: "Stripe webhook handling for refunds", status: "in_progress", priority: "high", assigned_to: ADMIN, due: 2 },
    { n: 2, project: 1, title: "QA pass on booking flow (mobile)", status: "todo", priority: "medium", assigned_to: OPS, due: 4 },
    { n: 3, project: 1, title: "Parent portal wireframes review", status: "review", priority: "medium", assigned_to: OPS, due: 1 },
    { n: 4, project: 2, title: "Collect product data samples", status: "todo", priority: "low", assigned_to: OPS, due: 9 },
    { n: 5, project: null, title: "Research 20 logistics leads in Texas", status: "done", priority: "medium", assigned_to: OPS, due: -3 },
  ].map((t) => ({
    id: id("6", t.n),
    project_id: t.project ? id("4", t.project) : null,
    title: t.title,
    description: null,
    status: t.status,
    priority: t.priority,
    assigned_to: t.assigned_to,
    due_date: date(t.due),
    created_by: ADMIN,
    created_at: iso(-6),
    updated_at: iso(-1),
  }));

  const followUps = [
    { n: 1, lead: 3, assigned: SALES, due: -1, action: "Send listing-portal estimate", status: "pending" },
    { n: 2, lead: 4, assigned: SALES, due: 1, action: "Discovery call with ops lead", status: "pending" },
    { n: 3, lead: 6, assigned: SALES, due: 3, action: "Check in on proposal decision", status: "pending" },
    { n: 4, lead: 11, assigned: OPS, due: -2, action: "Share two travel booking examples", status: "pending" },
    { n: 5, lead: 2, assigned: SALES, due: -4, action: "Send construction app examples", status: "completed" },
  ].map((f) => ({
    id: id("7", f.n),
    lead_id: id("1", f.lead),
    client_id: null,
    assigned_to: f.assigned,
    due_at: iso(f.due, 11),
    status: f.status,
    next_action: f.action,
    notes: null,
    completed_at: f.status === "completed" ? iso(f.due + 1) : null,
    created_by: f.assigned,
    created_at: iso(-8),
    updated_at: iso(-1),
  }));

  const meetings = [
    { n: 1, lead: 4, title: "Discovery call — Fieldstone Logistics", starts: 1, status: "scheduled", link: "Video call" },
    { n: 2, lead: 7, title: "Scope review — Atelier Verre", starts: 2, status: "scheduled", link: "Video call" },
    { n: 3, lead: 2, title: "Intro call — Kessler Bau", starts: -5, status: "completed", link: "Phone" },
  ].map((m) => ({
    id: id("8", m.n),
    lead_id: id("1", m.lead),
    client_id: null,
    title: m.title,
    starts_at: iso(m.starts, 15),
    ends_at: iso(m.starts, 16),
    location_or_link: m.link,
    status: m.status,
    notes: null,
    organizer_id: SALES,
    created_at: iso(-6),
    updated_at: iso(-1),
  }));

  const proposals = [
    { n: 1, lead: 6, title: "Online ordering & kitchen display", amount: 28000, status: "sent", sent: -2 },
    { n: 2, lead: 7, title: "Storefront phase 1", amount: 38000, status: "sent", sent: -6 },
    { n: 3, lead: 8, title: "Tutoring booking platform", amount: 21000, status: "accepted", sent: -32 },
  ].map((p) => ({
    id: id("a", p.n),
    lead_id: id("1", p.lead),
    client_id: p.lead === 8 ? id("3", 1) : null,
    title: p.title,
    amount: p.amount,
    currency: "USD",
    status: p.status,
    sent_at: iso(p.sent),
    valid_until: date(p.sent + 30),
    document_url: null,
    notes: null,
    created_by: SALES,
    created_at: iso(p.sent - 1),
    updated_at: iso(p.sent),
  }));

  const payments = [
    { n: 1, amount: 4200, type: "advance", status: "paid", due: -24, paid: -23, ref: "INV-0001" },
    { n: 2, amount: 4200, type: "milestone", status: "paid", due: -17, paid: -16, ref: "INV-0002" },
    { n: 3, amount: 8400, type: "milestone", status: "pending", due: 5, paid: null, ref: "INV-0003" },
    { n: 4, amount: 4200, type: "final", status: "pending", due: 35, paid: null, ref: null },
  ].map((p) => ({
    id: id("b", p.n),
    project_id: id("4", 1),
    client_id: id("3", 1),
    amount: p.amount,
    currency: "USD",
    type: p.type,
    status: p.status,
    due_date: date(p.due),
    paid_at: p.paid === null ? null : iso(p.paid),
    invoice_reference: p.ref,
    notes: null,
    recorded_by: ADMIN,
    created_at: iso(-25),
    updated_at: iso(-1),
  }));

  const profiles = [
    { id: ADMIN, email: "anant@demo.local", full_name: "Anant", role: "admin" },
    { id: SALES, email: "utkarsh@demo.local", full_name: "Utkarsh", role: "sales" },
    { id: OPS, email: "shubham@demo.local", full_name: "Shubham", role: "operations" },
  ].map((p) => ({ ...p, avatar_url: null, is_active: true, created_at: iso(-60), updated_at: iso(-60) }));

  return {
    profiles,
    team_invitations: [],
    leads,
    lead_notes: notes,
    lead_activities: activities,
    clients,
    projects,
    project_members: [],
    milestones,
    tasks,
    follow_ups: followUps,
    meetings,
    proposals,
    payments,
    audit_logs: [],
    newsletter_subscribers: [],
    job_applications: [],
  };
}
