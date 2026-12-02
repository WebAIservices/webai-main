-- =====================================================================
-- DEVELOPMENT-ONLY SEED DATA — never run against production.
-- Applied by `supabase db reset` on a local stack. All people, companies
-- and figures below are fictional placeholders on reserved .test domains.
--
-- Team members are NOT created here: invite them so the auth trigger
-- assigns roles, e.g. (as postgres / SQL editor):
--   insert into public.team_invitations (email, role) values ('you@example.test', 'admin');
-- then invite that email from the dashboard or Supabase Auth.
-- =====================================================================

insert into public.clients (id, name, company, email, country, industry)
values
  ('00000000-0000-4000-8000-000000000101', 'Sample Client', 'Example Holdings (demo)', 'client@example.test', 'United Kingdom', 'professional-services');

insert into public.leads (full_name, email, company, country, industry, source, status, estimated_value)
values
  ('Demo Lead One',   'lead.one@example.test',   'Demo Co (sample)',    'United States', 'real-estate',    'website',       'new',               4000),
  ('Demo Lead Two',   'lead.two@example.test',   'Sample Retail (demo)', 'Australia',     'ecommerce-retail','referral',      'contacted',         12000),
  ('Demo Lead Three', 'lead.three@example.test', 'Test Clinic (demo)',   'Singapore',     'healthcare',     'linkedin',      'proposal_sent',     18000),
  ('Demo Lead Four',  'lead.four@example.test',  'Placeholder Ltd',      'UAE',           'construction',   'cold_outreach', 'follow_up_later',   null);

insert into public.projects (client_id, name, status, start_date, deadline, budget)
values
  ('00000000-0000-4000-8000-000000000101', 'Demo website rebuild', 'in_progress', current_date - 14, current_date + 30, 6000);

insert into public.payments (client_id, amount, type, status, due_date)
values
  ('00000000-0000-4000-8000-000000000101', 2000, 'advance', 'paid', current_date - 14),
  ('00000000-0000-4000-8000-000000000101', 4000, 'final', 'pending', current_date + 30);
