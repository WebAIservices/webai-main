/**
 * Database types in the shape produced by `supabase gen types typescript`.
 *
 * Hand-written from supabase/migrations because no Supabase project exists
 * yet. Once one does, regenerate and replace this file:
 *   npx supabase gen types typescript --project-id <id> --schema public > src/types/database.ts
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type AppRole = "admin" | "sales" | "operations";
export type LeadStatus =
  | "new"
  | "contacted"
  | "interested"
  | "meeting_scheduled"
  | "requirements_collected"
  | "proposal_sent"
  | "negotiation"
  | "won"
  | "lost"
  | "follow_up_later";
export type LeadSource = "website" | "referral" | "cold_outreach" | "linkedin" | "upwork" | "other";
export type EnquiryType = "quote" | "contact";
export type FollowUpStatus = "pending" | "completed" | "cancelled";
export type ProjectStatus = "planning" | "in_progress" | "on_hold" | "completed" | "cancelled";
export type TaskStatus = "todo" | "in_progress" | "review" | "done";
export type TaskPriority = "low" | "medium" | "high" | "urgent";
export type ProposalStatus = "draft" | "sent" | "accepted" | "rejected" | "expired";
export type PaymentStatus = "pending" | "partially_paid" | "paid" | "overdue" | "cancelled";
export type PaymentType = "advance" | "milestone" | "final" | "retainer" | "other";
export type MeetingStatus = "scheduled" | "completed" | "cancelled" | "no_show";
export type EmailDeliveryStatus = "pending" | "sent" | "failed" | "skipped";
export type NoteKind = "note" | "call" | "email" | "meeting";
export type SubscriberStatus = "subscribed" | "unsubscribed";
export type ApplicationStatus = "new" | "reviewing" | "interview" | "offer" | "rejected" | "withdrawn";

/** Insert type: keys in `Req` are required, all other columns optional. */
type MakeInsert<Row, Req extends keyof Row> = { [K in Req]: Row[K] } & { [K in Exclude<keyof Row, Req>]?: Row[K] };
type MakeUpdate<Row> = { [K in keyof Row]?: Row[K] };
type Table<Row, Req extends keyof Row> = {
  Row: Row;
  Insert: MakeInsert<Row, Req>;
  Update: MakeUpdate<Row>;
  Relationships: [];
};

export type ProfileRow = {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: AppRole | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type TeamInvitationRow = {
  id: string;
  email: string;
  full_name: string | null;
  role: AppRole;
  invited_by: string | null;
  created_at: string;
  expires_at: string;
  accepted_at: string | null;
  revoked_at: string | null;
};

export type ClientRow = {
  id: string;
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  country: string | null;
  industry: string | null;
  website_url: string | null;
  notes: string | null;
  owner_id: string | null;
  lead_id: string | null;
  created_at: string;
  updated_at: string;
};

export type LeadRow = {
  id: string;
  full_name: string;
  email: string;
  company: string | null;
  phone: string | null;
  country: string | null;
  industry: string | null;
  website_url: string | null;
  source: LeadSource;
  status: LeadStatus;
  estimated_value: number | null;
  currency: string;
  assigned_to: string | null;
  created_by: string | null;
  client_id: string | null;
  last_contacted_at: string | null;
  next_follow_up_at: string | null;
  lost_reason: string | null;
  tags: string[];
  created_at: string;
  updated_at: string;
};

export type EnquiryRow = {
  id: string;
  type: EnquiryType;
  full_name: string;
  email: string;
  company: string | null;
  phone: string | null;
  country: string | null;
  website_url: string | null;
  services: string[];
  budget: string | null;
  timeline: string | null;
  message: string | null;
  preferred_contact: string | null;
  inquiry_category: string | null;
  privacy_accepted_at: string | null;
  source_page: string | null;
  utm: Json;
  ip_hash: string | null;
  user_agent: string | null;
  lead_id: string | null;
  confirmation_email_status: EmailDeliveryStatus;
  notification_email_status: EmailDeliveryStatus;
  email_error: string | null;
  created_at: string;
  updated_at: string;
};

export type LeadNoteRow = {
  id: string;
  lead_id: string;
  author_id: string | null;
  kind: NoteKind;
  body: string;
  call_outcome: string | null;
  created_at: string;
  updated_at: string;
};

export type LeadActivityRow = {
  id: string;
  lead_id: string;
  actor_id: string | null;
  type: string;
  details: Json;
  created_at: string;
};

export type FollowUpRow = {
  id: string;
  lead_id: string | null;
  client_id: string | null;
  assigned_to: string | null;
  due_at: string;
  status: FollowUpStatus;
  next_action: string;
  notes: string | null;
  completed_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ProjectRow = {
  id: string;
  client_id: string | null;
  name: string;
  description: string | null;
  status: ProjectStatus;
  start_date: string | null;
  deadline: string | null;
  budget: number | null;
  currency: string;
  deployment_url: string | null;
  repository_url: string | null;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
};

export type ProjectMemberRow = {
  project_id: string;
  profile_id: string;
  role_label: string | null;
  created_at: string;
};

export type MilestoneRow = {
  id: string;
  project_id: string;
  title: string;
  due_date: string | null;
  amount: number | null;
  completed_at: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type TaskRow = {
  id: string;
  project_id: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assigned_to: string | null;
  due_date: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type MeetingRow = {
  id: string;
  lead_id: string | null;
  client_id: string | null;
  title: string;
  starts_at: string;
  ends_at: string | null;
  location_or_link: string | null;
  status: MeetingStatus;
  notes: string | null;
  organizer_id: string | null;
  created_at: string;
  updated_at: string;
};

export type ProposalRow = {
  id: string;
  lead_id: string | null;
  client_id: string | null;
  title: string;
  amount: number | null;
  currency: string;
  status: ProposalStatus;
  sent_at: string | null;
  valid_until: string | null;
  document_url: string | null;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type PaymentRow = {
  id: string;
  project_id: string | null;
  client_id: string | null;
  amount: number;
  currency: string;
  type: PaymentType;
  status: PaymentStatus;
  due_date: string | null;
  paid_at: string | null;
  invoice_reference: string | null;
  notes: string | null;
  recorded_by: string | null;
  created_at: string;
  updated_at: string;
};

export type NewsletterSubscriberRow = {
  id: string;
  email: string;
  status: SubscriberStatus;
  source: string | null;
  consent_at: string;
  unsubscribed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type JobApplicationRow = {
  id: string;
  job_slug: string;
  full_name: string;
  email: string;
  phone: string | null;
  linkedin_url: string | null;
  portfolio_url: string | null;
  resume_url: string | null;
  cover_letter: string | null;
  status: ApplicationStatus;
  created_at: string;
  updated_at: string;
};

export type AuditLogRow = {
  id: number;
  table_name: string;
  record_id: string | null;
  action: "INSERT" | "UPDATE" | "DELETE";
  actor_id: string | null;
  old_data: Json | null;
  new_data: Json | null;
  changed_columns: string[] | null;
  created_at: string;
};

export type RateLimitRow = {
  key: string;
  window_started_at: string;
  hits: number;
};

export type DashboardStats = {
  total_leads: number;
  new_enquiries: number;
  contacted_leads: number;
  interested_leads: number;
  upcoming_follow_ups: number;
  overdue_follow_ups: number;
  scheduled_meetings: number;
  proposals_sent: number;
  deals_won: number;
  deals_lost: number;
  active_projects: number;
  /** null when the caller may not see financial records (non-admin). */
  recorded_revenue: number | null;
  outstanding_payments: number | null;
  pipeline_by_status: Partial<Record<LeadStatus, number>>;
};

export type CreateEnquiryResult = { enquiry_id: string; lead_id: string; lead_created: boolean };

export type Database = {
  public: {
    Tables: {
      profiles: Table<ProfileRow, "id" | "email">;
      team_invitations: Table<TeamInvitationRow, "email" | "role">;
      clients: Table<ClientRow, "name">;
      leads: Table<LeadRow, "full_name" | "email">;
      enquiries: Table<EnquiryRow, "type" | "full_name" | "email">;
      lead_notes: Table<LeadNoteRow, "lead_id" | "body">;
      lead_activities: Table<LeadActivityRow, "lead_id" | "type">;
      follow_ups: Table<FollowUpRow, "due_at" | "next_action">;
      projects: Table<ProjectRow, "name">;
      project_members: Table<ProjectMemberRow, "project_id" | "profile_id">;
      milestones: Table<MilestoneRow, "project_id" | "title">;
      tasks: Table<TaskRow, "title">;
      meetings: Table<MeetingRow, "title" | "starts_at">;
      proposals: Table<ProposalRow, "title">;
      payments: Table<PaymentRow, "amount">;
      newsletter_subscribers: Table<NewsletterSubscriberRow, "email">;
      job_applications: Table<JobApplicationRow, "job_slug" | "full_name" | "email">;
      audit_logs: Table<AuditLogRow, "table_name" | "action">;
      rate_limits: Table<RateLimitRow, "key">;
    };
    Views: { [_ in never]: never };
    Functions: {
      create_enquiry_with_lead: { Args: { payload: Json }; Returns: CreateEnquiryResult };
      hit_rate_limit: { Args: { p_key: string; p_window_seconds: number; p_max: number }; Returns: boolean };
      dashboard_stats: { Args: Record<PropertyKey, never>; Returns: DashboardStats };
      current_app_role: { Args: Record<PropertyKey, never>; Returns: AppRole | null };
      has_role: { Args: { roles: AppRole[] }; Returns: boolean };
      is_active_member: { Args: Record<PropertyKey, never>; Returns: boolean };
    };
    Enums: {
      app_role: AppRole;
      lead_status: LeadStatus;
      lead_source: LeadSource;
      enquiry_type: EnquiryType;
      follow_up_status: FollowUpStatus;
      project_status: ProjectStatus;
      task_status: TaskStatus;
      task_priority: TaskPriority;
      proposal_status: ProposalStatus;
      payment_status: PaymentStatus;
      payment_type: PaymentType;
      meeting_status: MeetingStatus;
      email_delivery_status: EmailDeliveryStatus;
      note_kind: NoteKind;
      subscriber_status: SubscriberStatus;
      application_status: ApplicationStatus;
    };
    CompositeTypes: { [_ in never]: never };
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
export type TablesInsert<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Update"];
export type Enums<T extends keyof Database["public"]["Enums"]> = Database["public"]["Enums"][T];
