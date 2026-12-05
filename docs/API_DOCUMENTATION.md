# API Documentation

The backend is `backend` (Express 5), served on port 4000 in development. All endpoints live under `/v1`, except
`GET /health` (`{ "ok": true, "data": { "status": "up", "time": "…" } }`) and the server-to-server `/internal/*`.

All JSON endpoints share one response envelope:

```json
{ "ok": true, "data": { "...": "..." } }
{ "ok": false, "error": { "code": "validation_error", "message": "Please check the highlighted fields.", "fields": { "email": "Enter a valid email address." } } }
```

| Status | `error.code` | Meaning |
| --- | --- | --- |
| 400 | `bad_request` / `spam_check_failed` | Malformed or non-JSON body, or the anti-spam check failed |
| 401 | `unauthorized` | No valid bearer token / active team member (or a bad internal key) |
| 403 | `forbidden` / `data_access` | Role lacks permission, or the row is not accessible under RLS |
| 404 | `not_found` | Endpoint or record does not exist, or is not visible to you |
| 413 | `payload_too_large` | Body over 64 KB (3 MB for `POST /v1/leads/import`) |
| 422 | `validation_error` | Field errors in `error.fields` (keys match request fields) |
| 429 | `rate_limited` | Too many requests; see the `Retry-After` header |
| 500 | `internal_error` | Unexpected failure (details only in server logs) |
| 503 | `service_unavailable` | Storage or the integration is not configured (production never fakes success) |

Messages are safe to show to users. Internal details are only logged.

Browsers may call the API only from origins listed in `WEB_ORIGIN` (CORS allowlist; methods GET/POST/PATCH/DELETE;
headers `Content-Type`, `Authorization`, `X-Demo-Member`).

## Public endpoints

Public forms go through the same pipeline: a size-capped JSON body, then a rate limit per hashed IP (Postgres `hit_rate_limit`, or in memory in development), then Zod validation, then a honeypot field `company_website` (must be empty) and a timing check (`elapsedMs` ≥ 2500), then Cloudflare Turnstile (`turnstileToken`) when it is configured. Raw IP addresses are never stored, only a salted hash.

### `POST /v1/quote` — website enquiry (rate limit 5/hour)

| Field | Type | Rules |
| --- | --- | --- |
| `fullName` | string | Required, 1–120 characters after trimming |
| `email` | string | Required, validated and lower-cased |
| `phone` | string | Optional, accepts international numbers and common formatting |
| `company` | string | Optional, up to 160 characters after trimming |
| `message` | string | Required, 1–5000 characters after trimming |
| `sourcePage`, `utm` | — | Optional source and campaign context |
| `turnstileToken`, `elapsedMs`, `company_website` | — | Verification token when configured, form timing and hidden spam protection |

**201** `{ "ok": true, "data": { "reference": "3F9A1C2B", "mode": "database" } }`. `mode` is `development` only for the local dev store (`backend/.data`).

Processing order:

1. Save the enquiry and create or reuse the lead (`create_enquiry_with_lead`, one transaction).
2. Respond to the client.
3. Run the existing client confirmation and sales notification after the response when configured, then record their delivery statuses. Missing email credentials produce a skipped status.

The endpoint also accepts the previous quote payload identified by its `description` field. That payload uses the existing country, service, budget, timeline, preferred contact and privacy acceptance rules.

### `POST /v1/contact` — legacy contact message (rate limit 6/hour)
Fields: `fullName`, `email`, `company?`, `phone?`, `category` (`new-project` | `existing-product` | `partnership` | `careers` | `other`), `message` (10–5000), `privacyAccepted: true`, plus the anti-spam fields. Response is the same as for `/v1/quote`.

### `POST /v1/newsletter` — subscribe (rate limit 5/hour)
`{ "email": "you@company.com", "source": "footer" }`. Honeypot `company`. No Turnstile. The subscription is an upsert on the email. **201** `{ "status": "subscribed" }`.

### `POST /v1/careers/apply` — job application (rate limit 4/hour)
`jobSlug` (must be an open role, otherwise **422**), `fullName`, `email`, `phone?`, `linkedinUrl?`, `portfolioUrl?`, `resumeUrl` (required link; no file uploads are accepted), `coverLetter?`, `privacyAccepted: true`. **201** `{ "status": "received" }`.

### CMS endpoints (web app, not the API)
These stay as Next.js routes in `frontend`; they are the only remaining `/api/*` routes.

| Endpoint | Purpose |
| --- | --- |
| `POST /api/revalidate` | Sanity webhook. The signature is verified with `SANITY_REVALIDATE_SECRET`, then `revalidateTag(type)` and `revalidateTag(type:slug)` are called with the `max` profile. **401** on a bad signature, **501** if not configured. |
| `GET /api/draft-mode/enable` / `GET /api/draft-mode/disable` | Sanity Presentation draft mode (needs `SANITY_API_READ_TOKEN`; **501** otherwise). |

## Internal endpoint

`POST /internal/rate-limit` — called by the web server for sign-in and password-reset throttling. Requires the
`X-Internal-Key` header to equal `INTERNAL_API_KEY` (**401** otherwise; **503** in production if unset; open in
development when unset). Body: `{ bucket: "login"|"reset", ip, windowSeconds, max }` → `{ allowed, retryAfter }`.

## Authenticated CRM endpoints

Send `Authorization: Bearer <supabase access token>`. The API verifies it with `getClaims()`, requires an active
profile with a role, and runs every query through a per-request Supabase client carrying that token. Authorization is
checked twice:

1. Server-side permissions (`@agency/shared/lib/auth/permissions`, via `getCrm(permission)`).
2. Postgres row-level security. Every query runs as the signed-in user.

In development demo mode (no Supabase) the caller is identified by the `X-Demo-Member` header instead.

| Method & path | Permission | Notes |
| --- | --- | --- |
| `GET /v1/me` | signed in | → `{ member }` (`no-store`) |
| `GET /v1/system/integrations` | `dashboard:view` | Which integrations are configured (booleans only) |
| `GET /v1/team/options` | `dashboard:view` | → `{ team }` for assignee pickers |
| `GET /v1/dashboard/stats` | `dashboard:view` | Output of `dashboard_stats()` (RLS applies). `recorded_revenue` and `outstanding_payments` are `null` for non-admins. `no-store`. |
| `GET /v1/leads` | `leads:read` (all roles) | Query: `q`, `status`, `source`, `country`, `industry`, `assigned` (`<uuid>` or `unassigned`). Operations members only receive leads they created or are assigned. → `{ leads, count }` |
| `POST /v1/leads` | `leads:create` | Body: `full_name`, `email` (required), plus `company`, `phone`, `country`, `industry`, `website_url`, `source`, `status`, `estimated_value`, `currency` (3 letters), `assigned_to` (only honoured for admin/sales). → **201** `{ lead }` |
| `POST /v1/leads/import` | `leads:import` | `{ csv }` (≤2 MB / 1,000 rows) → import summary |
| `GET /v1/leads/export.csv` | `leads:export` (admin, sales) | CSV that honours the leads filters. Cells starting with `= + - @` are prefixed with `'` to block formula injection. The dashboard serves it at `/dashboard/leads/export`, redirecting to `/login` on 401. |
| `GET /v1/leads/{id}` | `leads:read` | → `{ lead, notes, activities, followUps, meetings, proposals, enquiries }`. Meetings and proposals are empty when the role cannot read them. **404** if not visible. |
| `PATCH /v1/leads/{id}` | `leads:update` | Partial lead fields plus `lost_reason`. Status and assignment changes are written to `lead_activities`. → `{ lead }` |
| `POST /v1/leads/{id}/notes` | `notes:create` | `{ kind: "note"\|"call"\|"email"\|"meeting", body, call_outcome? }`. Calls, emails and meetings update `last_contacted_at`. → **201** `{ note }` |
| `GET /v1/enquiries` | `enquiries:read` | Query: `type` (`quote`\|`contact`), `q`, `limit` (≤1000) → `{ enquiries }` |
| `GET /v1/follow-ups` | `followups:read` | Query: `status`, `order` (`asc`\|`desc`), `limit` → `{ followUps }` |
| `POST /v1/follow-ups` | `followups:write` | `{ lead_id?, client_id?, due_at (ISO/datetime-local), next_action, notes?, assigned_to? }`. Operations members are always assigned to themselves. Also sets the lead's `next_follow_up_at`. → **201** `{ followUp }` |
| `PATCH /v1/follow-ups/{id}` | `followups:write` | `{ status: "pending"\|"completed"\|"cancelled" }`. Operations may change only their own. → `{ followUp }` |
| `GET /v1/clients` / `GET /v1/clients/{id}` | `clients:read` | List (query `q`, `country`, `industry`) → `{ clients }`; detail object |
| `POST /v1/clients` / `PATCH /v1/clients/{id}` | `clients:write` | → **201** / 200 `{ client }` |
| `GET /v1/projects` / `GET /v1/projects/{id}` | `projects:read` | List (query `status`, `q`) → `{ projects }`; detail object |
| `POST /v1/projects` / `PATCH /v1/projects/{id}` | `projects:write` | → **201** / 200 `{ project }` |
| `POST /v1/projects/{id}/milestones` | `projects:write` | → **201** `{ milestone }` |
| `PATCH /v1/milestones/{id}` | `projects:write` | `{ done: boolean }` → `{ milestone }` |
| `POST /v1/projects/{id}/members` / `DELETE /v1/projects/{id}/members/{profileId}` | `projects:write` | → **201** `{ added: true }` / `{ removed: true }` |
| `GET /v1/tasks` | `tasks:read` | Query: `status`, `priority`, `assigned`, `project` → `{ tasks }` |
| `POST /v1/tasks` | `tasks:write` | → **201** `{ task }` |
| `PATCH /v1/tasks/{id}` | `tasks:read` | `{ status }`; assignees may move their own tasks (service + RLS enforce ownership) → `{ task }` |
| `GET /v1/payments` | `payments:read` | → `{ payments }` |
| `POST /v1/payments` / `PATCH /v1/payments/{id}` | `payments:write` | Create, or `{ status }` → `{ payment }` |
| `GET /v1/meetings` | `meetings:read` | → `{ meetings }` |
| `POST /v1/meetings` / `PATCH /v1/meetings/{id}` | `meetings:write` | Creating moves a new/contacted/interested lead to `meeting_scheduled`; PATCH takes `{ status }` → `{ meeting }` |
| `GET /v1/proposals` | `proposals:read` | → `{ proposals }` |
| `POST /v1/proposals` / `PATCH /v1/proposals/{id}` | `proposals:write` | A `sent` proposal moves its lead to `proposal_sent` (unless won/lost/negotiation); PATCH takes `{ status }` → `{ proposal }` |
| `GET /v1/team/members` / `PATCH /v1/team/members/{id}` | `team:manage` | → `{ members }` / `{ member }` |
| `GET /v1/team/invitations` / `POST /v1/team/invitations` / `DELETE /v1/team/invitations/{id}` | `team:manage` | List, invite (**201**), revoke (`{ revoked: true }`) |
| `GET /v1/audit` | `audit:read` | Latest 50 audit entries → `{ entries }` |

Example:

```bash
curl -X PATCH https://api.example.com/v1/leads/7b1e…   \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <supabase access token>" \
  -d '{"status":"proposal_sent"}'
# 200 {"ok":true,"data":{"lead":{…,"status":"proposal_sent"}}}
```

The dashboard calls these endpoints from Server Actions (`frontend/src/features/*/actions.ts`) and server components via `frontend/src/lib/api/*`, which attach the signed-in user's access token. Next.js adds origin checks to the Server Actions.

## Development mode

Without Supabase, the API stores form submissions in `backend/.data/*.json`, and the dashboard runs in a labelled demo mode with fictional data. In a production build (`NODE_ENV=production`) neither fallback can activate: missing storage returns **503** and the dashboard is closed.
