-- =====================================================================
-- 0002 · Team profiles, invitations, role helpers
-- Public sign-up is disabled (supabase/config.toml). Even if it were
-- enabled by mistake, a user only gets a role through a pending
-- team_invitations row created by an admin; user_metadata is ignored.
-- =====================================================================

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  role public.app_role,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_role_idx on public.profiles (role) where is_active;
create unique index profiles_email_uidx on public.profiles (lower(email));

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create table public.team_invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  full_name text,
  role public.app_role not null,
  invited_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '14 days'),
  accepted_at timestamptz,
  revoked_at timestamptz
);
create unique index team_invitations_pending_uidx
  on public.team_invitations (lower(email))
  where accepted_at is null and revoked_at is null;

-- ---------------------------------------------------------------------
-- Foreign keys from core tables to profiles
-- ---------------------------------------------------------------------
alter table public.clients add constraint clients_owner_fk foreign key (owner_id) references public.profiles (id) on delete set null;
alter table public.leads add constraint leads_assigned_fk foreign key (assigned_to) references public.profiles (id) on delete set null;
alter table public.leads add constraint leads_created_by_fk foreign key (created_by) references public.profiles (id) on delete set null;
alter table public.lead_notes add constraint lead_notes_author_fk foreign key (author_id) references public.profiles (id) on delete set null;
alter table public.lead_activities add constraint lead_activities_actor_fk foreign key (actor_id) references public.profiles (id) on delete set null;
alter table public.follow_ups add constraint follow_ups_assigned_fk foreign key (assigned_to) references public.profiles (id) on delete set null;
alter table public.follow_ups add constraint follow_ups_created_by_fk foreign key (created_by) references public.profiles (id) on delete set null;
alter table public.project_members add constraint project_members_profile_fk foreign key (profile_id) references public.profiles (id) on delete cascade;
alter table public.tasks add constraint tasks_assigned_fk foreign key (assigned_to) references public.profiles (id) on delete set null;
alter table public.tasks add constraint tasks_created_by_fk foreign key (created_by) references public.profiles (id) on delete set null;
alter table public.meetings add constraint meetings_organizer_fk foreign key (organizer_id) references public.profiles (id) on delete set null;
alter table public.proposals add constraint proposals_created_by_fk foreign key (created_by) references public.profiles (id) on delete set null;
alter table public.payments add constraint payments_recorded_by_fk foreign key (recorded_by) references public.profiles (id) on delete set null;

-- ---------------------------------------------------------------------
-- Role helpers (used by RLS). security definer so they can read
-- profiles without recursing through profiles' own policies.
-- ---------------------------------------------------------------------
create or replace function public.current_app_role()
returns public.app_role
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.profiles p
  where p.id = auth.uid() and p.is_active
$$;

create or replace function public.has_role(roles public.app_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(public.current_app_role() = any (roles), false)
$$;

create or replace function public.is_active_member()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.current_app_role() is not null
$$;

-- ---------------------------------------------------------------------
-- New auth user → profile. Role comes ONLY from a pending invitation.
-- ---------------------------------------------------------------------
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  inv public.team_invitations%rowtype;
begin
  select * into inv
  from public.team_invitations i
  where lower(i.email) = lower(new.email)
    and i.accepted_at is null
    and i.revoked_at is null
    and i.expires_at > now()
  order by i.created_at desc
  limit 1;

  insert into public.profiles (id, email, full_name, role, is_active)
  values (
    new.id,
    new.email,
    coalesce(inv.full_name, nullif(new.raw_user_meta_data ->> 'full_name', '')),
    inv.role,            -- null when there is no invitation
    inv.id is not null
  );

  if inv.id is not null then
    update public.team_invitations set accepted_at = now() where id = inv.id;
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

-- ---------------------------------------------------------------------
-- Only admins may change role / is_active / email on a profile.
-- RLS cannot restrict individual columns, so this trigger does.
-- Service role (no auth.uid()) and direct superuser maintenance pass.
-- ---------------------------------------------------------------------
create or replace function public.guard_profile_privileged_columns()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    return new;
  end if;
  if (new.role is distinct from old.role
      or new.is_active is distinct from old.is_active
      or new.email is distinct from old.email
      or new.id is distinct from old.id)
     and coalesce(public.current_app_role() <> 'admin', true) then
    raise exception 'only administrators can change role, status or email'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger profiles_guard_privileged
  before update on public.profiles
  for each row execute function public.guard_profile_privileged_columns();
