import { authMode, type Member } from "@agency/shared/lib/auth/members";
import { assertMember } from "@/lib/auth/session";
import { currentAuth } from "@/lib/auth/request-context";
import type { Permission } from "@agency/shared/lib/auth/permissions";
import { demoGateway, supabaseGateway, type TableGateway } from "@/features/crm/gateway";
import type {
  AuditLogRow,
  ClientRow,
  EnquiryRow,
  FollowUpRow,
  JobApplicationRow,
  LeadActivityRow,
  LeadNoteRow,
  LeadRow,
  MeetingRow,
  MilestoneRow,
  NewsletterSubscriberRow,
  PaymentRow,
  ProfileRow,
  ProjectRow,
  ProposalRow,
  TaskRow,
  TeamInvitationRow,
} from "@agency/shared/types/database";

export interface CrmDb {
  profiles: TableGateway<ProfileRow>;
  invitations: TableGateway<TeamInvitationRow>;
  enquiries: TableGateway<EnquiryRow>;
  leads: TableGateway<LeadRow>;
  notes: TableGateway<LeadNoteRow>;
  activities: TableGateway<LeadActivityRow>;
  followUps: TableGateway<FollowUpRow>;
  clients: TableGateway<ClientRow>;
  projects: TableGateway<ProjectRow>;
  milestones: TableGateway<MilestoneRow>;
  tasks: TableGateway<TaskRow>;
  meetings: TableGateway<MeetingRow>;
  proposals: TableGateway<ProposalRow>;
  payments: TableGateway<PaymentRow>;
  subscribers: TableGateway<NewsletterSubscriberRow>;
  applications: TableGateway<JobApplicationRow>;
  audit: TableGateway<AuditLogRow & { id: number }>;
}

const tableNames: Record<keyof CrmDb, string> = {
  profiles: "profiles",
  invitations: "team_invitations",
  enquiries: "enquiries",
  leads: "leads",
  notes: "lead_notes",
  activities: "lead_activities",
  followUps: "follow_ups",
  clients: "clients",
  projects: "projects",
  milestones: "milestones",
  tasks: "tasks",
  meetings: "meetings",
  proposals: "proposals",
  payments: "payments",
  subscribers: "newsletter_subscribers",
  applications: "job_applications",
  audit: "audit_logs",
};

export interface Crm {
  member: Member;
  db: CrmDb;
  mode: "supabase" | "demo";
}

/**
 * Resolve the signed-in member (and permission) and return data gateways
 * bound to that member's session. With Supabase, every query is subject to
 * RLS for this user; in development demo mode, JSON fixtures are used.
 */
export async function getCrm(permission: Permission): Promise<Crm> {
  const member = assertMember(permission);
  const mode = authMode();
  if (mode === "supabase") {
    const client = currentAuth().client;
    if (!client) throw new Error("No Supabase client for this request.");
    const db = Object.fromEntries(
      Object.entries(tableNames).map(([k, table]) => [k, supabaseGateway(client as never, table)]),
    ) as unknown as CrmDb;
    return { member, db, mode };
  }
  if (mode === "demo") {
    const db = Object.fromEntries(Object.entries(tableNames).map(([k, table]) => [k, demoGateway(table)])) as unknown as CrmDb;
    return { member, db, mode };
  }
  throw new Error("The CRM requires Supabase configuration.");
}
