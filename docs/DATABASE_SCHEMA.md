# Database Schema

PostgreSQL on Supabase. Source of truth: `supabase/migrations/*.sql` (applied in filename order).
TypeScript types: `shared/src/types/database.ts` (regenerate with the Supabase CLI once a project exists).

| Migration | Contents |
| --- | --- |
| `…0001_core_schema.sql` | Enums, business tables, CHECK constraints, indexes, `updated_at` triggers |
| `…0002_auth_and_roles.sql` | `profiles`, `team_invitations`, FKs to profiles, role helpers, new-user trigger, privileged-column guard |
| `…0003_rls_policies.sql` | Grants, RLS enabled + forced on every table, per-role policies |
| `…0004_functions.sql` | `rate_limits`, `create_enquiry_with_lead`, `hit_rate_limit`, `dashboard_stats` |
| `…0005_audit.sql` | `audit_logs` (append-only) and audit triggers |

## Entity relationships

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "1:1 (trigger)"
  PROFILES ||--o{ TEAM_INVITATIONS : invites
  LEADS ||--o{ ENQUIRIES : "website enquiries"
  LEADS ||--o{ LEAD_NOTES : has
  LEADS ||--o{ LEAD_ACTIVITIES : has
  LEADS ||--o{ FOLLOW_UPS : has
  LEADS ||--o{ MEETINGS : has
  LEADS ||--o{ PROPOSALS : has
  CLIENTS ||--o{ LEADS : "converted from"
  CLIENTS ||--o{ PROJECTS : owns
  CLIENTS ||--o{ FOLLOW_UPS : has
  CLIENTS ||--o{ MEETINGS : has
  CLIENTS ||--o{ PROPOSALS : has
  CLIENTS ||--o{ PAYMENTS : pays
  PROJECTS ||--o{ PROJECT_MEMBERS : staffed_by
  PROJECTS ||--o{ MILESTONES : has
  PROJECTS ||--o{ TASKS : has
  PROJECTS ||--o{ PAYMENTS : billed
  PROFILES ||--o{ LEADS : "assigned_to / created_by"
  PROFILES ||--o{ TASKS : assigned_to
  PROFILES ||--o{ PROJECT_MEMBERS : member
```

All primary keys are UUID (`gen_random_uuid()`) except `audit_logs.id` (identity bigint) and
`rate_limits.key` (text). Every table has `created_at`; mutable tables have `updated_at` maintained
by trigger. Foreign keys to profiles use `on delete set null` so history survives a member leaving.

## Enums

| Enum | Values |
| --- | --- |
| `app_role` | admin, sales, operations |
| `lead_status` | new, contacted, interested, meeting_scheduled, requirements_collected, proposal_sent, negotiation, won, lost, follow_up_later |
| `lead_source` | website, referral, cold_outreach, linkedin, upwork, other |
| `enquiry_type` | quote, contact |
| `follow_up_status` | pending, completed, cancelled |
| `project_status` | planning, in_progress, on_hold, completed, cancelled |
| `task_status` / `task_priority` | todo, in_progress, review, done / low, medium, high, urgent |
| `proposal_status` | draft, sent, accepted, rejected, expired |
| `payment_status` / `payment_type` | pending, partially_paid, paid, overdue, cancelled / advance, milestone, final, retainer, other |
| `meeting_status` | scheduled, completed, cancelled, no_show |
| `email_delivery_status` | pending, sent, failed, skipped |
| `note_kind` | note, call, email, meeting |
| `subscriber_status` | subscribed, unsubscribed |
| `application_status` | new, reviewing, interview, offer, rejected, withdrawn |

## Tables (key columns)

| Table | Purpose | Notable columns / constraints |
| --- | --- | --- |
| `profiles` | One row per team member (`id` = `auth.users.id`) | `role app_role` (null = no access), `is_active` |
| `team_invitations` | Admin-created invitations; the only way to get a role | partial unique index on pending `lower(email)`, `expires_at` (14 days) |
| `enquiries` | Every website form submission | `type`, `services text[]`, `budget`, `timeline`, `utm jsonb`, `ip_hash`, `lead_id`, `confirmation_email_status`, `notification_email_status`, `email_error` |
| `leads` | Sales pipeline | `status`, `source`, `estimated_value numeric(12,2) ≥ 0`, `currency ~ ^[A-Z]{3}$`, `assigned_to`, `created_by`, `client_id`, `next_follow_up_at`, `tags text[]` |
| `lead_notes` | Notes and call logs | `kind`, `call_outcome`, `author_id` |
| `lead_activities` | Timeline events | `type text`, `details jsonb`, `actor_id` (null = system) |
| `follow_ups` | Scheduled next actions | `due_at`, `status`, `next_action`; must reference a lead or a client |
| `clients` | Converted customers | `owner_id`, `lead_id` |
| `projects` | Delivery projects | `status`, `deadline ≥ start_date`, `budget`, `deployment_url`, `repository_url` |
| `project_members` | Staffing (PK `project_id, profile_id`) | `role_label` |
| `milestones` | Project milestones | `due_date`, `amount`, `sort_order` |
| `tasks` | Work items | `status`, `priority`, `assigned_to`, `due_date` |
| `meetings` | Calls and meetings | `ends_at > starts_at` |
| `proposals` | Proposals sent | `status`, `amount`, `valid_until`, `document_url` |
| `payments` | Payment records (no processing) | `amount ≥ 0`, `type`, `status`, `due_date`, `paid_at`, `invoice_reference` |
| `newsletter_subscribers` | Newsletter list | unique `lower(email)`, `consent_at` |
| `job_applications` | Careers applications | `job_slug`, `status`, `resume_url` |
| `audit_logs` | Append-only change log | `table_name`, `record_id`, `action`, `actor_id`, `old_data`, `new_data`, `changed_columns` |
| `rate_limits` | Fixed-window counters for public endpoints | `key`, `window_started_at`, `hits` |

Indexes exist on every foreign key and on the filter/sort columns used by the dashboard:
`leads(status | assigned_to | created_by | country | industry | lower(email) | created_at desc)`,
`enquiries(created_at desc | type | lower(email))`, `follow_ups(status, due_at)`, `tasks(assigned_to, status)`,
`payments(status, due_date)`, `meetings(starts_at)`, `audit_logs(table_name, record_id)`, etc.

## Authorization model

Three layers: the Next.js proxy (session), server-side permission checks, and **RLS (authoritative)**.

- `public.current_app_role()` → the caller's role, or null if no profile / inactive.
- `public.has_role(app_role[])`, `public.is_active_member()` → used by every policy.
  All three are `security definer`, `stable`, `set search_path = ''`.
- **New users**: trigger `on_auth_user_created` creates the profile. The role is copied **only** from
  a pending, unexpired `team_invitations` row with the same `lower(email)`; `user_metadata` is
  ignored, so a self-registered user (if sign-up were ever re-enabled) gets `role = null`, no access.
- **Privileged columns**: trigger `profiles_guard_privileged` rejects changes to `role`, `is_active`,
  `email` or `id` unless the caller is an admin (RLS cannot restrict individual columns).
- `anon` has no privileges on any table. Public forms are handled by server code using the
  **secret (service-role) key**, after validation, Turnstile and rate limiting.

### RLS matrix

R = select, C = insert, U = update, D = delete. "own" = `assigned_to`/`author_id` is the caller;
"created/assigned" = `created_by` or `assigned_to` is the caller.

| Table | admin | sales | operations |
| --- | --- | --- | --- |
| profiles | CRUD | R active members; U self (non-privileged columns) | R active members; U self (non-privileged columns) |
| team_invitations | CRUD | – | – |
| enquiries | CRUD | R U | R |
| leads | CRUD | R C U (all) | C (as creator); R U created/assigned |
| lead_notes | CRUD | R C (visible leads); U D own | R C (visible leads) |
| lead_activities | CRUD | R C (visible leads) | R C (visible leads) |
| follow_ups | CRUD | CRUD | R C U own |
| clients | CRUD | R C U | R |
| projects | CRUD | R | R U |
| project_members | CRUD | – | R |
| milestones | CRUD | R | R U |
| tasks | CRUD | R; U own | CRUD |
| meetings | CRUD | CRUD | R |
| proposals | CRUD | CRUD | – |
| payments | CRUD | – | – |
| newsletter_subscribers | CRUD | R | R |
| job_applications | CRUD | – | R U |
| audit_logs | R | – | – |
| rate_limits | – (service role only) | – | – |

Inactive members and users without a role match no policy. Nobody can delete leads except admins.

## Functions

| Signature | Security | Callable by | Notes |
| --- | --- | --- | --- |
| `create_enquiry_with_lead(payload jsonb) returns jsonb` | invoker | **service_role only** | One transaction: finds the latest lead with the same `lower(email)` (row-locked) or creates one (`source='website'`, `status='new'`), inserts the enquiry with `lead_id`, writes a `lead_activities` row. Returns `{enquiry_id, lead_id, lead_created}`. Payload keys: `type`, `full_name`*, `email`*, `company`, `phone`, `country`, `website_url`, `services` (array), `budget`, `timeline`, `message`, `preferred_contact`, `inquiry_category`, `privacy_accepted` (bool), `source_page`, `utm` (object), `ip_hash`, `user_agent`. |
| `hit_rate_limit(p_key text, p_window_seconds int, p_max int) returns boolean` | invoker | **service_role only** | Fixed window, atomic upsert; `true` = allowed. Prunes windows older than a day. |
| `dashboard_stats() returns jsonb` | **invoker** (RLS applies) | authenticated | Counts per role's visibility; `recorded_revenue` / `outstanding_payments` are `null` for non-admins. Includes `pipeline_by_status`. Raises 42501 for non-members. |
| `current_app_role()`, `has_role(app_role[])`, `is_active_member()` | definer | anyone (return null/false for anon) | RLS helpers. |

Email delivery is recorded on the enquiry (`*_email_status`, `email_error`) by the server **after**
the enquiry is committed, so an email failure never loses a saved enquiry.

## Audit logging

`write_audit_log()` (security definer) records INSERT/UPDATE/DELETE on `leads`, `clients`,
`payments`, `proposals`, `team_invitations`, and UPDATE/DELETE on `profiles` **only when `role`,
`is_active` or `email` change**. Each row stores `actor_id = auth.uid()` (null for service-role or
system changes), `old_data`, `new_data` and `changed_columns` (excluding `updated_at`; no-op
updates are skipped). A `BEFORE UPDATE OR DELETE` trigger makes `audit_logs` append-only for every
role, including the service role.

## Applying migrations

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push            # applies supabase/migrations to the linked project
# local stack (requires Docker):
npx supabase start && npx supabase db reset   # migrations + supabase/seed.sql
```

After the first push: in the dashboard disable public sign-ups (Authentication → Providers), then
create the first admin invitation in the SQL editor and invite that email:

```sql
insert into public.team_invitations (email, full_name, role) values ('admin@yourdomain.com', 'Anant', 'admin');
```

`supabase/seed.sql` is **development-only** fictional data on `.test` domains; never run it in production.

## Testing (no Docker needed)

```bash
npx vitest run --config vitest.db.config.mts
```

`tests/db/pglite-harness.ts` loads all migrations into PGlite (Postgres compiled to WASM) on top of
a Supabase stub (`auth.users`, `auth.uid()`, `auth.jwt()`, roles `anon` / `authenticated` /
`service_role` with BYPASSRLS) and runs queries with `SET LOCAL ROLE` plus the same JWT claim
settings PostgREST uses. `tests/db/rls.test.ts` covers invitations, anon denial, each role's
permissions, append-only audit logs, enquiry/lead dedupe and rate limiting (17 tests).

Limitations: GoTrue (auth emails, invites), PostgREST HTTP behaviour and Storage are not emulated;
`pgcrypto` and other Supabase extensions are not loaded (none are required by the schema).
