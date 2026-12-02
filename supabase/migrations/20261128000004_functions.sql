-- =====================================================================
-- 0004 · Server functions
-- create_enquiry_with_lead and hit_rate_limit are callable ONLY with the
-- service-role key from server code (after validation, Turnstile and
-- rate limiting). anon/authenticated cannot execute them.
-- =====================================================================

create table public.rate_limits (
  key text primary key,
  window_started_at timestamptz not null default now(),
  hits int not null default 0
);
alter table public.rate_limits enable row level security;
alter table public.rate_limits force row level security;
revoke all on public.rate_limits from anon, authenticated, public;
grant all on public.rate_limits to service_role;

-- ---------------------------------------------------------------------
-- create_enquiry_with_lead(payload jsonb) → {enquiry_id, lead_id, lead_created}
-- One transaction: enquiry + lead (deduplicated by email) + activity.
-- ---------------------------------------------------------------------
create or replace function public.create_enquiry_with_lead(payload jsonb)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_email text := lower(trim(payload ->> 'email'));
  v_lead_id uuid;
  v_lead_created boolean := false;
  v_enquiry_id uuid;
  v_type public.enquiry_type := coalesce(payload ->> 'type', 'contact')::public.enquiry_type;
begin
  if v_email is null or v_email = '' then
    raise exception 'email is required' using errcode = '22023';
  end if;
  if coalesce(trim(payload ->> 'full_name'), '') = '' then
    raise exception 'full_name is required' using errcode = '22023';
  end if;

  select l.id into v_lead_id
  from public.leads l
  where lower(l.email) = v_email
  order by l.created_at desc
  limit 1
  for update;

  if v_lead_id is null then
    insert into public.leads (full_name, email, company, phone, country, website_url, source, status)
    values (
      trim(payload ->> 'full_name'),
      v_email,
      nullif(trim(payload ->> 'company'), ''),
      nullif(trim(payload ->> 'phone'), ''),
      nullif(trim(payload ->> 'country'), ''),
      nullif(trim(payload ->> 'website_url'), ''),
      'website',
      'new'
    )
    returning id into v_lead_id;
    v_lead_created := true;
  end if;

  insert into public.enquiries (
    type, full_name, email, company, phone, country, website_url, services, budget, timeline,
    message, preferred_contact, inquiry_category, privacy_accepted_at, source_page, utm,
    ip_hash, user_agent, lead_id
  ) values (
    v_type,
    trim(payload ->> 'full_name'),
    v_email,
    nullif(trim(payload ->> 'company'), ''),
    nullif(trim(payload ->> 'phone'), ''),
    nullif(trim(payload ->> 'country'), ''),
    nullif(trim(payload ->> 'website_url'), ''),
    coalesce(array(select jsonb_array_elements_text(coalesce(payload -> 'services', '[]'::jsonb))), '{}'),
    nullif(payload ->> 'budget', ''),
    nullif(payload ->> 'timeline', ''),
    nullif(payload ->> 'message', ''),
    nullif(payload ->> 'preferred_contact', ''),
    nullif(payload ->> 'inquiry_category', ''),
    case when (payload ->> 'privacy_accepted')::boolean then now() end,
    nullif(payload ->> 'source_page', ''),
    coalesce(payload -> 'utm', '{}'::jsonb),
    nullif(payload ->> 'ip_hash', ''),
    left(nullif(payload ->> 'user_agent', ''), 500),
    v_lead_id
  )
  returning id into v_enquiry_id;

  insert into public.lead_activities (lead_id, actor_id, type, details)
  values (
    v_lead_id,
    null,
    case when v_lead_created then 'lead_created_from_enquiry' else 'enquiry_received' end,
    jsonb_build_object('enquiry_id', v_enquiry_id, 'enquiry_type', v_type)
  );

  return jsonb_build_object(
    'enquiry_id', v_enquiry_id,
    'lead_id', v_lead_id,
    'lead_created', v_lead_created
  );
end;
$$;

-- ---------------------------------------------------------------------
-- hit_rate_limit(key, window_seconds, max) → true when the hit is allowed
-- Fixed window, atomic upsert.
-- ---------------------------------------------------------------------
create or replace function public.hit_rate_limit(p_key text, p_window_seconds int, p_max int)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_hits int;
begin
  insert into public.rate_limits as r (key, window_started_at, hits)
  values (p_key, now(), 1)
  on conflict (key) do update
    set hits = case
                 when r.window_started_at < now() - make_interval(secs => p_window_seconds) then 1
                 else r.hits + 1
               end,
        window_started_at = case
                 when r.window_started_at < now() - make_interval(secs => p_window_seconds) then now()
                 else r.window_started_at
               end
  returning hits into v_hits;

  -- opportunistic cleanup of stale windows
  delete from public.rate_limits where window_started_at < now() - interval '1 day';

  return v_hits <= p_max;
end;
$$;

revoke all on function public.create_enquiry_with_lead(jsonb) from public, anon, authenticated;
revoke all on function public.hit_rate_limit(text, int, int) from public, anon, authenticated;
grant execute on function public.create_enquiry_with_lead(jsonb) to service_role;
grant execute on function public.hit_rate_limit(text, int, int) to service_role;

-- ---------------------------------------------------------------------
-- dashboard_stats() — security invoker, so every count respects RLS:
-- a role that cannot see payments gets null money figures.
-- ---------------------------------------------------------------------
create or replace function public.dashboard_stats()
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  can_see_money boolean := public.has_role(array['admin']::public.app_role[]);
begin
  if not public.is_active_member() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'total_leads',         (select count(*) from public.leads),
    'new_enquiries',       (select count(*) from public.enquiries where created_at > now() - interval '30 days'),
    'contacted_leads',     (select count(*) from public.leads where status = 'contacted'),
    'interested_leads',    (select count(*) from public.leads where status = 'interested'),
    'upcoming_follow_ups', (select count(*) from public.follow_ups where status = 'pending' and due_at >= now()),
    'overdue_follow_ups',  (select count(*) from public.follow_ups where status = 'pending' and due_at < now()),
    'scheduled_meetings',  (select count(*) from public.meetings where status = 'scheduled' and starts_at >= now()),
    'proposals_sent',      (select count(*) from public.proposals where status = 'sent'),
    'deals_won',           (select count(*) from public.leads where status = 'won'),
    'deals_lost',          (select count(*) from public.leads where status = 'lost'),
    'active_projects',     (select count(*) from public.projects where status in ('planning', 'in_progress')),
    'recorded_revenue',    case when can_see_money then
                             (select coalesce(sum(amount), 0) from public.payments where status = 'paid') end,
    'outstanding_payments', case when can_see_money then
                             (select coalesce(sum(amount), 0) from public.payments
                              where status in ('pending', 'partially_paid', 'overdue')) end,
    'pipeline_by_status',  (select coalesce(jsonb_object_agg(status, n), '{}'::jsonb)
                            from (select status, count(*) as n from public.leads group by status) s)
  );
end;
$$;

revoke all on function public.dashboard_stats() from public, anon;
grant execute on function public.dashboard_stats() to authenticated, service_role;
