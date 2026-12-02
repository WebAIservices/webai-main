import { Router } from "express";
import { z } from "zod";
import { features } from "@agency/shared/config/features";
import { leadFiltersSchema, followUpSchema } from "@agency/shared/features/leads/schemas";
import { meetingStatusSchema } from "@agency/shared/features/meetings/schemas";
import { proposalStatusSchema } from "@agency/shared/features/proposals/schemas";
import { UnauthenticatedError } from "@agency/shared/lib/errors";
import { createClient, getClientDetail, listClients, updateClient } from "@/features/clients/service";
import { getCrm } from "@/features/crm/context";
import { getTeamOptions } from "@/features/crm/team";
import { addNote, createLead, dashboardStats, exportLeadsCsv, getLead, getLeadDetail, importLeads, listLeads, updateLead } from "@/features/leads/service";
import { createMeeting, listMeetings } from "@/features/meetings/service";
import { createPayment, listPayments, setPaymentStatus } from "@/features/payments/service";
import {
  addMember,
  addMilestone,
  createProject,
  getProjectDetail,
  listProjects,
  removeMember,
  setMilestoneDone,
  updateProject,
} from "@/features/projects/service";
import { createProposal, listProposals } from "@/features/proposals/service";
import { createTask, listTasks, setTaskStatus } from "@/features/tasks/service";
import { inviteMember, listAudit, listInvitations, listMembers, revokeInvitation, updateMember } from "@/features/team/service";
import { BusinessRuleError, NotFoundError, toReply } from "@/lib/api/errors";
import { body, idParam, query, route } from "@/lib/api/handler";
import { ok, send } from "@/lib/api/response";
import { currentAuth } from "@/lib/auth/request-context";

/**
 * Authenticated CRM endpoints. Every handler asks getCrm() for a specific
 * permission; with Supabase every query additionally runs under the caller's
 * RLS policies.
 */
export const crmRouter = Router();

const created = <T>(data: T) => ok(data, { status: 201 });
const noStore = { headers: { "Cache-Control": "no-store" } };

/* ------------------------------ Identity ------------------------------ */

crmRouter.get(
  "/me",
  route(async () => {
    const { member } = currentAuth();
    if (!member) throw new UnauthenticatedError();
    return ok({ member }, noStore);
  }),
);

/** Which server-side integrations are configured (booleans only, never values). */
crmRouter.get(
  "/system/integrations",
  route(async () => {
    await getCrm("dashboard:view");
    const set = (name: string) => Boolean(process.env[name]?.trim());
    return ok({
      supabase: features.supabase,
      supabaseAdmin: features.supabaseAdmin,
      email: features.email,
      turnstile: set("TURNSTILE_SECRET_KEY"),
      sentry: features.sentry,
      sanity: features.sanity,
    });
  }),
);

crmRouter.get(
  "/team/options",
  route(async () => ok({ team: await getTeamOptions(await getCrm("dashboard:view")) })),
);

crmRouter.get(
  "/dashboard/stats",
  route(async () => ok(await dashboardStats(await getCrm("dashboard:view")), noStore)),
);

/* -------------------------------- Leads ------------------------------- */

crmRouter.get(
  "/leads",
  route(async (req) => {
    const crm = await getCrm("leads:read");
    const leads = await listLeads(crm, leadFiltersSchema.parse(query(req)));
    return ok({ leads, count: leads.length });
  }),
);

crmRouter.post(
  "/leads",
  route(async (req) => created({ lead: await createLead(await getCrm("leads:create"), body(req)) })),
);

const MAX_CSV_CHARS = 2 * 1024 * 1024;

crmRouter.post(
  "/leads/import",
  route(async (req) => {
    const crm = await getCrm("leads:import");
    const csv = z.string().min(1, "Choose a CSV file.").max(MAX_CSV_CHARS, "The file is larger than 2 MB.").parse(body(req).csv);
    return ok(await importLeads(crm, csv));
  }),
);

crmRouter.get("/leads/export.csv", async (req, res) => {
  try {
    const crm = await getCrm("leads:export");
    const csv = await exportLeadsCsv(crm, leadFiltersSchema.parse(query(req)));
    res
      .status(200)
      .setHeader("Content-Type", "text/csv; charset=utf-8")
      .setHeader("Content-Disposition", `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"`)
      .setHeader("Cache-Control", "no-store")
      .send(csv);
  } catch (error) {
    send(res, toReply(error));
  }
});

crmRouter.get(
  "/leads/:id",
  route(async (req) => {
    const detail = await getLeadDetail(await getCrm("leads:read"), idParam(req));
    if (!detail) throw new NotFoundError("Lead");
    return ok(detail);
  }),
);

crmRouter.patch(
  "/leads/:id",
  route(async (req) => ok({ lead: await updateLead(await getCrm("leads:update"), idParam(req), body(req)) })),
);

crmRouter.post(
  "/leads/:id/notes",
  route(async (req) => created({ note: await addNote(await getCrm("notes:create"), idParam(req), body(req)) })),
);

/* ------------------------------ Enquiries ----------------------------- */

const listLimit = z.coerce.number().int().min(1).max(1000).optional();

crmRouter.get(
  "/enquiries",
  route(async (req) => {
    const crm = await getCrm("enquiries:read");
    const q = query(req);
    const type = z.enum(["quote", "contact"]).optional().parse(q.type || undefined);
    const term = q.q?.slice(0, 80);
    const enquiries = await crm.db.enquiries.list({
      where: { type },
      search: term ? { columns: ["full_name", "email", "company", "message"], term } : undefined,
      order: { column: "created_at" },
      limit: listLimit.parse(q.limit),
    });
    return ok({ enquiries });
  }),
);

/* ------------------------------ Follow-ups ---------------------------- */

crmRouter.get(
  "/follow-ups",
  route(async (req) => {
    const crm = await getCrm("followups:read");
    const q = query(req);
    const status = z.enum(["pending", "completed", "cancelled"]).optional().parse(q.status || undefined);
    const followUps = await crm.db.followUps.list({
      where: { status },
      order: { column: "due_at", ascending: q.order !== "desc" },
      limit: listLimit.parse(q.limit),
    });
    return ok({ followUps });
  }),
);

crmRouter.post(
  "/follow-ups",
  route(async (req) => {
    const crm = await getCrm("followups:write");
    const data = followUpSchema.parse(body(req));
    if (data.lead_id && !(await getLead(crm, data.lead_id))) throw new NotFoundError("Lead");
    const dueAt = new Date(data.due_at).toISOString();
    const followUp = await crm.db.followUps.insert({
      lead_id: data.lead_id ?? null,
      client_id: data.client_id ?? null,
      due_at: dueAt,
      next_action: data.next_action,
      notes: data.notes ?? null,
      assigned_to: crm.member.role === "operations" ? crm.member.id : (data.assigned_to ?? crm.member.id),
      created_by: crm.member.id,
      status: "pending",
    });
    if (data.lead_id) await crm.db.leads.update(data.lead_id, { next_follow_up_at: dueAt });
    return created({ followUp });
  }),
);

crmRouter.patch(
  "/follow-ups/:id",
  route(async (req) => {
    const crm = await getCrm("followups:write");
    const id = idParam(req);
    const status = z.enum(["pending", "completed", "cancelled"]).parse(body(req).status);
    const existing = await crm.db.followUps.get(id);
    if (!existing) throw new NotFoundError("Follow-up");
    if (crm.member.role === "operations" && existing.assigned_to !== crm.member.id) {
      throw new BusinessRuleError("This follow-up is not assigned to you.");
    }
    const followUp = await crm.db.followUps.update(id, { status, completed_at: status === "completed" ? new Date().toISOString() : null });
    return ok({ followUp });
  }),
);

/* ------------------------------- Clients ------------------------------ */

crmRouter.get(
  "/clients",
  route(async (req) => {
    const q = query(req);
    const clients = await listClients(await getCrm("clients:read"), { q: q.q?.slice(0, 80) || undefined, country: q.country, industry: q.industry });
    return ok({ clients });
  }),
);

crmRouter.post(
  "/clients",
  route(async (req) => created({ client: await createClient(await getCrm("clients:write"), body(req)) })),
);

crmRouter.get(
  "/clients/:id",
  route(async (req) => {
    const detail = await getClientDetail(await getCrm("clients:read"), idParam(req));
    if (!detail) throw new NotFoundError("Client");
    return ok(detail);
  }),
);

crmRouter.patch(
  "/clients/:id",
  route(async (req) => ok({ client: await updateClient(await getCrm("clients:write"), idParam(req), body(req)) })),
);

/* ------------------------------- Projects ----------------------------- */

crmRouter.get(
  "/projects",
  route(async (req) => {
    const q = query(req);
    return ok({ projects: await listProjects(await getCrm("projects:read"), { status: q.status, q: q.q?.slice(0, 80) }) });
  }),
);

crmRouter.post(
  "/projects",
  route(async (req) => created({ project: await createProject(await getCrm("projects:write"), body(req)) })),
);

crmRouter.get(
  "/projects/:id",
  route(async (req) => {
    const detail = await getProjectDetail(await getCrm("projects:read"), idParam(req));
    if (!detail) throw new NotFoundError("Project");
    return ok(detail);
  }),
);

crmRouter.patch(
  "/projects/:id",
  route(async (req) => ok({ project: await updateProject(await getCrm("projects:write"), idParam(req), body(req)) })),
);

crmRouter.post(
  "/projects/:id/milestones",
  route(async (req) =>
    created({ milestone: await addMilestone(await getCrm("projects:write"), { ...body(req), project_id: idParam(req) }) }),
  ),
);

crmRouter.patch(
  "/milestones/:id",
  route(async (req) => {
    const done = z.boolean().parse(body(req).done);
    return ok({ milestone: await setMilestoneDone(await getCrm("projects:write"), idParam(req), done) });
  }),
);

crmRouter.post(
  "/projects/:id/members",
  route(async (req) => {
    await addMember(await getCrm("projects:write"), { ...body(req), project_id: idParam(req) });
    return created({ added: true });
  }),
);

crmRouter.delete(
  "/projects/:id/members/:profileId",
  route(async (req) => {
    await removeMember(await getCrm("projects:write"), idParam(req), idParam(req, "profileId"));
    return ok({ removed: true });
  }),
);

/* -------------------------------- Tasks ------------------------------- */

crmRouter.get(
  "/tasks",
  route(async (req) => {
    const q = query(req);
    return ok({
      tasks: await listTasks(await getCrm("tasks:read"), { status: q.status, priority: q.priority, assigned: q.assigned, project: q.project }),
    });
  }),
);

crmRouter.post(
  "/tasks",
  route(async (req) => created({ task: await createTask(await getCrm("tasks:write"), body(req)) })),
);

// Assignees may move their own tasks, so this checks tasks:read; the service and RLS enforce ownership.
crmRouter.patch(
  "/tasks/:id",
  route(async (req) => ok({ task: await setTaskStatus(await getCrm("tasks:read"), idParam(req), body(req).status) })),
);

/* ------------------------------- Payments ----------------------------- */

crmRouter.get(
  "/payments",
  route(async () => ok({ payments: await listPayments(await getCrm("payments:read")) })),
);

crmRouter.post(
  "/payments",
  route(async (req) => created({ payment: await createPayment(await getCrm("payments:write"), body(req)) })),
);

crmRouter.patch(
  "/payments/:id",
  route(async (req) => ok({ payment: await setPaymentStatus(await getCrm("payments:write"), idParam(req), body(req).status) })),
);

/* ------------------------------- Meetings ----------------------------- */

crmRouter.get(
  "/meetings",
  route(async () => ok({ meetings: await listMeetings(await getCrm("meetings:read")) })),
);

crmRouter.post(
  "/meetings",
  route(async (req) => {
    const crm = await getCrm("meetings:write");
    const meeting = await createMeeting(crm, body(req));
    if (meeting.lead_id) {
      const lead = await crm.db.leads.get(meeting.lead_id);
      if (lead && ["new", "contacted", "interested"].includes(lead.status)) {
        await crm.db.leads.update(meeting.lead_id, { status: "meeting_scheduled" });
      }
    }
    return created({ meeting });
  }),
);

crmRouter.patch(
  "/meetings/:id",
  route(async (req) => {
    const crm = await getCrm("meetings:write");
    const meeting = await crm.db.meetings.update(idParam(req), { status: meetingStatusSchema.parse(body(req).status) });
    return ok({ meeting });
  }),
);

/* ------------------------------- Proposals ---------------------------- */

crmRouter.get(
  "/proposals",
  route(async () => ok({ proposals: await listProposals(await getCrm("proposals:read")) })),
);

crmRouter.post(
  "/proposals",
  route(async (req) => {
    const crm = await getCrm("proposals:write");
    const proposal = await createProposal(crm, body(req));
    if (proposal.lead_id && proposal.status === "sent") {
      const lead = await crm.db.leads.get(proposal.lead_id);
      if (lead && !["won", "lost", "negotiation"].includes(lead.status)) {
        await crm.db.leads.update(proposal.lead_id, { status: "proposal_sent" });
      }
    }
    return created({ proposal });
  }),
);

crmRouter.patch(
  "/proposals/:id",
  route(async (req) => {
    const crm = await getCrm("proposals:write");
    const id = idParam(req);
    const status = proposalStatusSchema.parse(body(req).status);
    const existing = await crm.db.proposals.get(id);
    if (!existing) throw new NotFoundError("Proposal");
    const proposal = await crm.db.proposals.update(id, {
      status,
      ...(status === "sent" && !existing.sent_at ? { sent_at: new Date().toISOString() } : {}),
    });
    return ok({ proposal });
  }),
);

/* --------------------------------- Team ------------------------------- */

crmRouter.get(
  "/team/members",
  route(async () => ok({ members: await listMembers(await getCrm("team:manage")) })),
);

crmRouter.patch(
  "/team/members/:id",
  route(async (req) => ok({ member: await updateMember(await getCrm("team:manage"), { ...body(req), id: idParam(req) }) })),
);

crmRouter.get(
  "/team/invitations",
  route(async () => ok({ invitations: await listInvitations(await getCrm("team:manage")) })),
);

crmRouter.post(
  "/team/invitations",
  route(async (req) => created(await inviteMember(await getCrm("team:manage"), body(req)))),
);

crmRouter.delete(
  "/team/invitations/:id",
  route(async (req) => {
    await revokeInvitation(await getCrm("team:manage"), idParam(req));
    return ok({ revoked: true });
  }),
);

crmRouter.get(
  "/audit",
  route(async () => ok({ entries: await listAudit(await getCrm("audit:read")) })),
);

