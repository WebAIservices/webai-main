-- =====================================================================
-- 0003 · Row Level Security
-- Matrix (see docs/DATABASE_SCHEMA.md): admin = everything,
-- sales = pipeline, operations = research/delivery. anon = nothing.
-- Inactive users / users without a role match no policy at all.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Privileges: anon gets nothing; authenticated gets table privileges
-- that RLS then narrows; service_role (server only) bypasses RLS.
-- ---------------------------------------------------------------------
revoke all on all tables in schema public from anon;
revoke all on all tables in schema public from public;
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant all on all tables in schema public to service_role;
alter default privileges in schema public revoke all on tables from anon;

do $$
declare t text;
begin
  foreach t in array array[
    'profiles','team_invitations','clients','leads','enquiries','lead_notes','lead_activities',
    'follow_ups','projects','project_members','milestones','tasks','meetings','proposals',
    'payments','newsletter_subscribers','job_applications'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
  end loop;
end $$;

-- Admin: full access on every table above.
do $$
declare t text;
begin
  foreach t in array array[
    'profiles','team_invitations','clients','leads','enquiries','lead_notes','lead_activities',
    'follow_ups','projects','project_members','milestones','tasks','meetings','proposals',
    'payments','newsletter_subscribers','job_applications'
  ] loop
    execute format(
      'create policy admin_all on public.%I for all to authenticated
         using (public.has_role(array[''admin'']::public.app_role[]))
         with check (public.has_role(array[''admin'']::public.app_role[]))', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- profiles: members read active colleagues + themselves; update self
-- (privileged columns guarded by trigger in 0002).
-- ---------------------------------------------------------------------
create policy profiles_member_read on public.profiles for select to authenticated
  using (public.is_active_member() and (is_active or id = auth.uid()));
create policy profiles_self_update on public.profiles for update to authenticated
  using (public.is_active_member() and id = auth.uid())
  with check (id = auth.uid());

-- team_invitations: admin only (admin_all).

-- ---------------------------------------------------------------------
-- enquiries: sales read/update, operations read
-- ---------------------------------------------------------------------
create policy enquiries_read on public.enquiries for select to authenticated
  using (public.has_role(array['sales','operations']::public.app_role[]));
create policy enquiries_sales_update on public.enquiries for update to authenticated
  using (public.has_role(array['sales']::public.app_role[]))
  with check (public.has_role(array['sales']::public.app_role[]));

-- ---------------------------------------------------------------------
-- leads
-- ---------------------------------------------------------------------
create policy leads_sales_read on public.leads for select to authenticated
  using (public.has_role(array['sales']::public.app_role[]));
create policy leads_ops_read on public.leads for select to authenticated
  using (public.has_role(array['operations']::public.app_role[])
         and (created_by = auth.uid() or assigned_to = auth.uid()));
create policy leads_insert on public.leads for insert to authenticated
  with check (
    public.has_role(array['sales']::public.app_role[])
    or (public.has_role(array['operations']::public.app_role[]) and created_by = auth.uid())
  );
create policy leads_sales_update on public.leads for update to authenticated
  using (public.has_role(array['sales']::public.app_role[]))
  with check (public.has_role(array['sales']::public.app_role[]));
create policy leads_ops_update on public.leads for update to authenticated
  using (public.has_role(array['operations']::public.app_role[])
         and (created_by = auth.uid() or assigned_to = auth.uid()))
  with check (created_by = auth.uid() or assigned_to = auth.uid());

-- ---------------------------------------------------------------------
-- lead_notes / lead_activities (visibility follows the parent lead,
-- because the subquery on leads is itself subject to leads' RLS)
-- ---------------------------------------------------------------------
create policy lead_notes_read on public.lead_notes for select to authenticated
  using (public.has_role(array['sales','operations']::public.app_role[])
         and exists (select 1 from public.leads l where l.id = lead_id));
create policy lead_notes_insert on public.lead_notes for insert to authenticated
  with check (public.has_role(array['sales','operations']::public.app_role[])
              and author_id = auth.uid()
              and exists (select 1 from public.leads l where l.id = lead_id));
create policy lead_notes_sales_update_own on public.lead_notes for update to authenticated
  using (public.has_role(array['sales']::public.app_role[]) and author_id = auth.uid())
  with check (author_id = auth.uid());
create policy lead_notes_sales_delete_own on public.lead_notes for delete to authenticated
  using (public.has_role(array['sales']::public.app_role[]) and author_id = auth.uid());

create policy lead_activities_read on public.lead_activities for select to authenticated
  using (public.has_role(array['sales','operations']::public.app_role[])
         and exists (select 1 from public.leads l where l.id = lead_id));
create policy lead_activities_insert on public.lead_activities for insert to authenticated
  with check (public.has_role(array['sales','operations']::public.app_role[])
              and actor_id = auth.uid()
              and exists (select 1 from public.leads l where l.id = lead_id));

-- ---------------------------------------------------------------------
-- follow_ups: sales full CRUD; operations own (assigned_to = self)
-- ---------------------------------------------------------------------
create policy follow_ups_sales_all on public.follow_ups for all to authenticated
  using (public.has_role(array['sales']::public.app_role[]))
  with check (public.has_role(array['sales']::public.app_role[]));
create policy follow_ups_ops_read on public.follow_ups for select to authenticated
  using (public.has_role(array['operations']::public.app_role[]) and assigned_to = auth.uid());
create policy follow_ups_ops_insert on public.follow_ups for insert to authenticated
  with check (public.has_role(array['operations']::public.app_role[]) and assigned_to = auth.uid());
create policy follow_ups_ops_update on public.follow_ups for update to authenticated
  using (public.has_role(array['operations']::public.app_role[]) and assigned_to = auth.uid())
  with check (assigned_to = auth.uid());

-- ---------------------------------------------------------------------
-- clients: sales read/insert/update; operations read
-- ---------------------------------------------------------------------
create policy clients_read on public.clients for select to authenticated
  using (public.has_role(array['sales','operations']::public.app_role[]));
create policy clients_sales_insert on public.clients for insert to authenticated
  with check (public.has_role(array['sales']::public.app_role[]));
create policy clients_sales_update on public.clients for update to authenticated
  using (public.has_role(array['sales']::public.app_role[]))
  with check (public.has_role(array['sales']::public.app_role[]));

-- ---------------------------------------------------------------------
-- projects / members / milestones
-- ---------------------------------------------------------------------
create policy projects_read on public.projects for select to authenticated
  using (public.has_role(array['sales','operations']::public.app_role[]));
create policy projects_ops_update on public.projects for update to authenticated
  using (public.has_role(array['operations']::public.app_role[]))
  with check (public.has_role(array['operations']::public.app_role[]));

create policy project_members_read on public.project_members for select to authenticated
  using (public.has_role(array['operations']::public.app_role[]));

create policy milestones_read on public.milestones for select to authenticated
  using (public.has_role(array['sales','operations']::public.app_role[]));
create policy milestones_ops_update on public.milestones for update to authenticated
  using (public.has_role(array['operations']::public.app_role[]))
  with check (public.has_role(array['operations']::public.app_role[]));

-- ---------------------------------------------------------------------
-- tasks: operations full CRUD; sales read + update own assigned
-- ---------------------------------------------------------------------
create policy tasks_ops_all on public.tasks for all to authenticated
  using (public.has_role(array['operations']::public.app_role[]))
  with check (public.has_role(array['operations']::public.app_role[]));
create policy tasks_sales_read on public.tasks for select to authenticated
  using (public.has_role(array['sales']::public.app_role[]));
create policy tasks_sales_update_assigned on public.tasks for update to authenticated
  using (public.has_role(array['sales']::public.app_role[]) and assigned_to = auth.uid())
  with check (assigned_to = auth.uid());

-- ---------------------------------------------------------------------
-- meetings: sales full CRUD; operations read
-- ---------------------------------------------------------------------
create policy meetings_sales_all on public.meetings for all to authenticated
  using (public.has_role(array['sales']::public.app_role[]))
  with check (public.has_role(array['sales']::public.app_role[]));
create policy meetings_ops_read on public.meetings for select to authenticated
  using (public.has_role(array['operations']::public.app_role[]));

-- ---------------------------------------------------------------------
-- proposals: sales full CRUD
-- ---------------------------------------------------------------------
create policy proposals_sales_all on public.proposals for all to authenticated
  using (public.has_role(array['sales']::public.app_role[]))
  with check (public.has_role(array['sales']::public.app_role[]));

-- payments: admin only (admin_all).

-- ---------------------------------------------------------------------
-- newsletter / job applications
-- ---------------------------------------------------------------------
create policy newsletter_read on public.newsletter_subscribers for select to authenticated
  using (public.has_role(array['sales','operations']::public.app_role[]));

create policy job_applications_ops_read on public.job_applications for select to authenticated
  using (public.has_role(array['operations']::public.app_role[]));
create policy job_applications_ops_update on public.job_applications for update to authenticated
  using (public.has_role(array['operations']::public.app_role[]))
  with check (public.has_role(array['operations']::public.app_role[]));
