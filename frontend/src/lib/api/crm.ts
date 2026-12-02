import "server-only";
import type { ClientDetail, LeadDetail, ProjectDetail, TeamOption } from "@agency/shared/api/dto";
import type { LeadFilters } from "@agency/shared/features/leads/schemas";
import type {
  AuditLogRow,
  ClientRow,
  DashboardStats,
  EnquiryRow,
  FollowUpRow,
  LeadRow,
  MeetingRow,
  PaymentRow,
  ProfileRow,
  ProjectRow,
  ProposalRow,
  TaskRow,
  TeamInvitationRow,
} from "@agency/shared/types/database";
import { apiFetch, ApiRequestError } from "@/lib/api/server";

/**
 * Read-side of the CRM for dashboard Server Components. Every call goes to
 * the backend API; permissions and RLS are applied there for the caller.
 */

const orNull = async <T>(p: Promise<T>): Promise<T | null> => {
  try {
    return await p;
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) return null;
    throw error;
  }
};

export const getTeamOptions = async () => (await apiFetch<{ team: TeamOption[] }>("/v1/team/options")).team;
export const dashboardStats = () => apiFetch<DashboardStats>("/v1/dashboard/stats");

export const listLeads = async (filters: LeadFilters = {}) =>
  (await apiFetch<{ leads: LeadRow[] }>("/v1/leads", { query: filters as Record<string, string | undefined> })).leads;
export const getLeadDetail = (id: string) => orNull(apiFetch<LeadDetail>(`/v1/leads/${encodeURIComponent(id)}`));

export const listEnquiries = async (f: { type?: string; q?: string; limit?: number } = {}) =>
  (await apiFetch<{ enquiries: EnquiryRow[] }>("/v1/enquiries", { query: f })).enquiries;
export const listFollowUps = async (f: { status?: string; order?: "asc" | "desc"; limit?: number } = {}) =>
  (await apiFetch<{ followUps: FollowUpRow[] }>("/v1/follow-ups", { query: f })).followUps;

export const listClients = async (f: { q?: string; country?: string; industry?: string } = {}) =>
  (await apiFetch<{ clients: ClientRow[] }>("/v1/clients", { query: f })).clients;
export const getClientDetail = (id: string) => orNull(apiFetch<ClientDetail>(`/v1/clients/${encodeURIComponent(id)}`));

export const listProjects = async (f: { status?: string; q?: string } = {}) =>
  (await apiFetch<{ projects: ProjectRow[] }>("/v1/projects", { query: f })).projects;
export const getProjectDetail = (id: string) => orNull(apiFetch<ProjectDetail>(`/v1/projects/${encodeURIComponent(id)}`));

export const listTasks = async (f: { status?: string; priority?: string; assigned?: string; project?: string } = {}) =>
  (await apiFetch<{ tasks: TaskRow[] }>("/v1/tasks", { query: f })).tasks;
export const listPayments = async () => (await apiFetch<{ payments: PaymentRow[] }>("/v1/payments")).payments;
export const listMeetings = async () => (await apiFetch<{ meetings: MeetingRow[] }>("/v1/meetings")).meetings;
export const listProposals = async () => (await apiFetch<{ proposals: ProposalRow[] }>("/v1/proposals")).proposals;

export const listMembers = async () => (await apiFetch<{ members: ProfileRow[] }>("/v1/team/members")).members;
export const listInvitations = async () => (await apiFetch<{ invitations: TeamInvitationRow[] }>("/v1/team/invitations")).invitations;
export const listAudit = async () => (await apiFetch<{ entries: (AuditLogRow & { id: number })[] }>("/v1/audit")).entries;

export interface ServerIntegrations {
  supabase: boolean;
  supabaseAdmin: boolean;
  email: boolean;
  turnstile: boolean;
  sentry: boolean;
  sanity: boolean;
}
export const getIntegrations = () => apiFetch<ServerIntegrations>("/v1/system/integrations");
