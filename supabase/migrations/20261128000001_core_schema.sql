-- =====================================================================
-- 0001 · Core schema: enums, tables, constraints, indexes, timestamps
-- Foreign keys to public.profiles are added in 0002 (profiles lives there).
-- =====================================================================

-- gen_random_uuid() is built into Postgres 13+; no extension needed.

-- ---------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------
create type public.app_role as enum ('admin', 'sales', 'operations');
create type public.lead_status as enum (
  'new', 'contacted', 'interested', 'meeting_scheduled', 'requirements_collected',
  'proposal_sent', 'negotiation', 'won', 'lost', 'follow_up_later'
);
create type public.lead_source as enum ('website', 'referral', 'cold_outreach', 'linkedin', 'upwork', 'other');
create type public.enquiry_type as enum ('quote', 'contact');
create type public.follow_up_status as enum ('pending', 'completed', 'cancelled');
create type public.project_status as enum ('planning', 'in_progress', 'on_hold', 'completed', 'cancelled');
create type public.task_status as enum ('todo', 'in_progress', 'review', 'done');
create type public.task_priority as enum ('low', 'medium', 'high', 'urgent');
create type public.proposal_status as enum ('draft', 'sent', 'accepted', 'rejected', 'expired');
create type public.payment_status as enum ('pending', 'partially_paid', 'paid', 'overdue', 'cancelled');
create type public.payment_type as enum ('advance', 'milestone', 'final', 'retainer', 'other');
create type public.meeting_status as enum ('scheduled', 'completed', 'cancelled', 'no_show');
create type public.email_delivery_status as enum ('pending', 'sent', 'failed', 'skipped');
create type public.note_kind as enum ('note', 'call', 'email', 'meeting');
create type public.subscriber_status as enum ('subscribed', 'unsubscribed');
create type public.application_status as enum ('new', 'reviewing', 'interview', 'offer', 'rejected', 'withdrawn');

-- ---------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Clients (before leads, because leads.client_id references it)
-- ---------------------------------------------------------------------
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 200),
  company text,
  email text check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text,
  country text,
  industry text,
  website_url text,
  notes text,
  owner_id uuid,
  lead_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index clients_owner_idx on public.clients (owner_id);
create index clients_lead_idx on public.clients (lead_id);
create index clients_country_idx on public.clients (country);
create index clients_email_idx on public.clients (lower(email));

-- ---------------------------------------------------------------------
-- Leads
-- ---------------------------------------------------------------------
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 1 and 200),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  company text,
  phone text,
  country text,
  industry text,
  website_url text,
  source public.lead_source not null default 'other',
  status public.lead_status not null default 'new',
  estimated_value numeric(12, 2) check (estimated_value is null or estimated_value >= 0),
  currency char(3) not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  assigned_to uuid,
  created_by uuid,
  client_id uuid references public.clients (id) on delete set null,
  last_contacted_at timestamptz,
  next_follow_up_at timestamptz,
  lost_reason text,
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index leads_status_idx on public.leads (status);
create index leads_assigned_idx on public.leads (assigned_to);
create index leads_created_by_idx on public.leads (created_by);
create index leads_country_idx on public.leads (country);
create index leads_industry_idx on public.leads (industry);
create index leads_email_idx on public.leads (lower(email));
create index leads_created_at_idx on public.leads (created_at desc);
create index leads_client_idx on public.leads (client_id);

alter table public.clients
  add constraint clients_lead_fk foreign key (lead_id) references public.leads (id) on delete set null;

-- ---------------------------------------------------------------------
-- Enquiries (website submissions)
-- ---------------------------------------------------------------------
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  type public.enquiry_type not null,
  full_name text not null check (char_length(full_name) between 1 and 200),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  company text,
  phone text,
  country text,
  website_url text,
  services text[] not null default '{}',
  budget text,
  timeline text,
  message text check (message is null or char_length(message) <= 10000),
  preferred_contact text,
  inquiry_category text,
  privacy_accepted_at timestamptz,
  source_page text,
  utm jsonb not null default '{}'::jsonb,
  ip_hash text,
  user_agent text,
  lead_id uuid references public.leads (id) on delete set null,
  confirmation_email_status public.email_delivery_status not null default 'pending',
  notification_email_status public.email_delivery_status not null default 'pending',
  email_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index enquiries_lead_idx on public.enquiries (lead_id);
create index enquiries_created_at_idx on public.enquiries (created_at desc);
create index enquiries_type_idx on public.enquiries (type);
create index enquiries_email_idx on public.enquiries (lower(email));

-- ---------------------------------------------------------------------
-- Lead notes / activities / follow-ups
-- ---------------------------------------------------------------------
create table public.lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  author_id uuid,
  kind public.note_kind not null default 'note',
  body text not null check (char_length(body) between 1 and 10000),
  call_outcome text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index lead_notes_lead_idx on public.lead_notes (lead_id, created_at desc);
create index lead_notes_author_idx on public.lead_notes (author_id);

create table public.lead_activities (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  actor_id uuid,
  type text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index lead_activities_lead_idx on public.lead_activities (lead_id, created_at desc);
create index lead_activities_actor_idx on public.lead_activities (actor_id);

create table public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.leads (id) on delete cascade,
  client_id uuid references public.clients (id) on delete cascade,
  assigned_to uuid,
  due_at timestamptz not null,
  status public.follow_up_status not null default 'pending',
  next_action text not null check (char_length(next_action) between 1 and 500),
  notes text,
  completed_at timestamptz,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint follow_ups_target_chk check (lead_id is not null or client_id is not null)
);
create index follow_ups_due_idx on public.follow_ups (status, due_at);
create index follow_ups_assigned_idx on public.follow_ups (assigned_to);
create index follow_ups_lead_idx on public.follow_ups (lead_id);
create index follow_ups_client_idx on public.follow_ups (client_id);

-- ---------------------------------------------------------------------
-- Projects, members, milestones, tasks
-- ---------------------------------------------------------------------
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients (id) on delete set null,
  name text not null check (char_length(name) between 1 and 200),
  description text,
  status public.project_status not null default 'planning',
  start_date date,
  deadline date,
  budget numeric(12, 2) check (budget is null or budget >= 0),
  currency char(3) not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  deployment_url text,
  repository_url text,
  internal_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projects_dates_chk check (deadline is null or start_date is null or deadline >= start_date)
);
create index projects_client_idx on public.projects (client_id);
create index projects_status_idx on public.projects (status);

create table public.project_members (
  project_id uuid not null references public.projects (id) on delete cascade,
  profile_id uuid not null,
  role_label text,
  created_at timestamptz not null default now(),
  primary key (project_id, profile_id)
);
create index project_members_profile_idx on public.project_members (profile_id);

create table public.milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  title text not null,
  due_date date,
  amount numeric(12, 2) check (amount is null or amount >= 0),
  completed_at timestamptz,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index milestones_project_idx on public.milestones (project_id, sort_order);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 300),
  description text,
  status public.task_status not null default 'todo',
  priority public.task_priority not null default 'medium',
  assigned_to uuid,
  due_date date,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tasks_project_idx on public.tasks (project_id);
create index tasks_assigned_idx on public.tasks (assigned_to, status);
create index tasks_due_idx on public.tasks (due_date);

-- ---------------------------------------------------------------------
-- Meetings, proposals, payments
-- ---------------------------------------------------------------------
create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.leads (id) on delete set null,
  client_id uuid references public.clients (id) on delete set null,
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  location_or_link text,
  status public.meeting_status not null default 'scheduled',
  notes text,
  organizer_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint meetings_time_chk check (ends_at is null or ends_at > starts_at)
);
create index meetings_starts_idx on public.meetings (starts_at);
create index meetings_lead_idx on public.meetings (lead_id);
create index meetings_client_idx on public.meetings (client_id);
create index meetings_organizer_idx on public.meetings (organizer_id);

create table public.proposals (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.leads (id) on delete set null,
  client_id uuid references public.clients (id) on delete set null,
  title text not null,
  amount numeric(12, 2) check (amount is null or amount >= 0),
  currency char(3) not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  status public.proposal_status not null default 'draft',
  sent_at timestamptz,
  valid_until date,
  document_url text,
  notes text,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index proposals_status_idx on public.proposals (status);
create index proposals_lead_idx on public.proposals (lead_id);
create index proposals_client_idx on public.proposals (client_id);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects (id) on delete set null,
  client_id uuid references public.clients (id) on delete set null,
  amount numeric(12, 2) not null check (amount >= 0),
  currency char(3) not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  type public.payment_type not null default 'milestone',
  status public.payment_status not null default 'pending',
  due_date date,
  paid_at timestamptz,
  invoice_reference text,
  notes text,
  recorded_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index payments_project_idx on public.payments (project_id);
create index payments_client_idx on public.payments (client_id);
create index payments_status_idx on public.payments (status, due_date);

-- ---------------------------------------------------------------------
-- Newsletter + careers
-- ---------------------------------------------------------------------
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  status public.subscriber_status not null default 'subscribed',
  source text,
  consent_at timestamptz not null default now(),
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index newsletter_email_uidx on public.newsletter_subscribers (lower(email));

create table public.job_applications (
  id uuid primary key default gen_random_uuid(),
  job_slug text not null,
  full_name text not null,
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text,
  linkedin_url text,
  portfolio_url text,
  resume_url text,
  cover_letter text check (cover_letter is null or char_length(cover_letter) <= 10000),
  status public.application_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index job_applications_job_idx on public.job_applications (job_slug, created_at desc);

-- ---------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'clients','leads','enquiries','lead_notes','follow_ups','projects','milestones',
    'tasks','meetings','proposals','payments','newsletter_subscribers','job_applications'
  ] loop
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      t || '_set_updated_at', t);
  end loop;
end $$;
