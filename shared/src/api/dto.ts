/**
 * Response shapes of the CRM API (backend) consumed by the web app.
 * Kept here so both sides compile against the same contract.
 */
import type { TeamOption } from "@agency/shared/features/crm/team-names";
import type {
  ClientRow,
  EnquiryRow,
  FollowUpRow,
  LeadActivityRow,
  LeadNoteRow,
  LeadRow,
  MeetingRow,
  MilestoneRow,
  PaymentRow,
  ProjectMemberRow,
  ProjectRow,
  ProposalRow,
  TaskRow,
} from "@agency/shared/types/database";

export type { TeamOption };

export interface LeadDetail {
  lead: LeadRow;
  notes: LeadNoteRow[];
  activities: LeadActivityRow[];
  followUps: FollowUpRow[];
  meetings: MeetingRow[];
  proposals: ProposalRow[];
  enquiries: EnquiryRow[];
}

export interface ClientDetail {
  client: ClientRow;
  projects: ProjectRow[];
  meetings: MeetingRow[];
  payments: PaymentRow[] | null;
  lead: LeadRow | null;
}

export type ProjectMember = ProjectMemberRow & { id: string };

export interface ProjectDetail {
  project: ProjectRow;
  milestones: MilestoneRow[];
  tasks: TaskRow[];
  members: ProjectMember[];
  client: ClientRow | null;
}

export interface ImportResult {
  imported: number;
  errors: string[];
}

/** Envelope used by every API response. */
export interface ApiErrorBody {
  code: string;
  message: string;
  fields?: Record<string, string>;
}

export type ApiEnvelope<T> = { ok: true; data: T } | { ok: false; error: ApiErrorBody };
