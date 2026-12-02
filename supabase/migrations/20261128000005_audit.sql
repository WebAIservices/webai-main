-- =====================================================================
-- 0005 · Audit logging for sensitive changes
-- Rows are written only by the security-definer trigger; admins can read;
-- nobody (including admins via the API) can update or delete them.
-- =====================================================================

create table public.audit_logs (
  id bigint generated always as identity primary key,
  table_name text not null,
  record_id text,
  action text not null check (action in ('INSERT', 'UPDATE', 'DELETE')),
  actor_id uuid,
  old_data jsonb,
  new_data jsonb,
  changed_columns text[],
  created_at timestamptz not null default now()
);
create index audit_logs_table_record_idx on public.audit_logs (table_name, record_id);
create index audit_logs_actor_idx on public.audit_logs (actor_id);
create index audit_logs_created_idx on public.audit_logs (created_at desc);

alter table public.audit_logs enable row level security;
alter table public.audit_logs force row level security;
revoke all on public.audit_logs from public, anon, authenticated;
grant select on public.audit_logs to authenticated;
grant select on public.audit_logs to service_role;

create policy audit_logs_admin_read on public.audit_logs for select to authenticated
  using (public.has_role(array['admin']::public.app_role[]));

-- Append-only, even for privileged roles that bypass RLS.
create or replace function public.audit_logs_immutable()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'audit_logs is append-only' using errcode = '42501';
end;
$$;

create trigger audit_logs_no_update
  before update or delete on public.audit_logs
  for each row execute function public.audit_logs_immutable();

-- ---------------------------------------------------------------------
-- Generic audit trigger. TG_ARGV may list columns to watch; when given,
-- UPDATEs that touch none of them are not logged (used for profiles).
-- ---------------------------------------------------------------------
create or replace function public.write_audit_log()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb := case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end;
  v_new jsonb := case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end;
  v_changed text[];
  v_watch text[] := tg_argv;
begin
  if tg_op = 'UPDATE' then
    select coalesce(array_agg(k order by k), '{}')
      into v_changed
    from jsonb_object_keys(v_new) as k
    where v_new -> k is distinct from v_old -> k
      and k <> 'updated_at';

    if cardinality(v_changed) = 0 then
      return new;
    end if;
    if cardinality(v_watch) > 0 and not (v_changed && v_watch) then
      return new;
    end if;
  end if;

  insert into public.audit_logs (table_name, record_id, action, actor_id, old_data, new_data, changed_columns)
  values (
    tg_table_name,
    coalesce(v_new ->> 'id', v_old ->> 'id'),
    tg_op,
    auth.uid(),
    v_old,
    v_new,
    v_changed
  );

  return coalesce(new, old);
end;
$$;

create trigger leads_audit after insert or update or delete on public.leads
  for each row execute function public.write_audit_log();
create trigger clients_audit after insert or update or delete on public.clients
  for each row execute function public.write_audit_log();
create trigger payments_audit after insert or update or delete on public.payments
  for each row execute function public.write_audit_log();
create trigger proposals_audit after insert or update or delete on public.proposals
  for each row execute function public.write_audit_log();
create trigger team_invitations_audit after insert or update or delete on public.team_invitations
  for each row execute function public.write_audit_log();
create trigger profiles_audit after update or delete on public.profiles
  for each row execute function public.write_audit_log('role', 'is_active', 'email');
