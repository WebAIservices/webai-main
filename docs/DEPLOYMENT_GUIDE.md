# Deployment guide

For Hosting.com, use one production worker for Next.js and Express. The two workspaces can still run independently in local development and in split deployments. The split deployment steps below use Vercel and a Node host. Each workspace has its own development template in `frontend/.env.example` and `backend/.env.example`.

## Hosting.com Mini IN with Enhance

The production entry point starts one HTTP listener on `0.0.0.0:3000`. It sends `/v1/*`, `/internal/*` and `/health` to the existing Express app. Next.js handles the other paths, including `/api/*`, auth callbacks and static assets. A GitHub deploy must produce both `backend/dist/app.js` and `frontend/.next/BUILD_ID` in the same release. The independent Express entry point is also built as `backend/dist/server.js`.

### Build-time environment

Use the following as shell assignments in `$HOME/webaiservices-build.env` for the website user. The home directory holds `deploys` in Enhance, so this file persists when `deploys/current` changes. Keep it outside the website document root.

```sh
NODE_ENV=production
WEB_BUILD_SERIAL=1
NEXT_TELEMETRY_DISABLED=1
NEXT_PUBLIC_SITE_URL='https://webaiservices.com'
NEXT_PUBLIC_API_URL=''
NEXT_PUBLIC_SUPABASE_URL='https://YOUR_PROJECT_REF.supabase.co'
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY='YOUR_SUPABASE_PUBLISHABLE_KEY'

# Copy existing public settings where applicable.
# NEXT_PUBLIC_TURNSTILE_SITE_KEY='YOUR_EXISTING_SITE_KEY'
# NEXT_PUBLIC_SANITY_PROJECT_ID='YOUR_EXISTING_PROJECT_ID'
# NEXT_PUBLIC_SANITY_DATASET='production'
# NEXT_PUBLIC_SANITY_API_VERSION='2026-11-01'
# NEXT_PUBLIC_CONTACT_EMAIL='YOUR_PUBLIC_CONTACT_EMAIL'
# NEXT_PUBLIC_GA_MEASUREMENT_ID='YOUR_EXISTING_MEASUREMENT_ID'
```

Use the existing Supabase project values. Next.js embeds the public variables when it builds. An empty `NEXT_PUBLIC_API_URL` makes the browser call the API on the website origin. The frontend production build can finish before the combined listener exists. `WEB_BUILD_SERIAL=1` limits Next.js prerendering to one worker and one page at a time. The backend and frontend builds run in sequence.

Set this **GitHub build command** for the existing site, from the repository root.

```sh
set -a && . "$HOME/webaiservices-build.env" && set +a && npm ci --include=dev && npm run build -w @agency/backend && npm run build -w @agency/frontend
```

Keep `node_modules` with the release. Both applications resolve their npm workspace dependencies there at runtime. Use the regular Next.js production output with Cache Components enabled. The custom startup uses that build directly. Next.js standalone output generates its own server and is incompatible with a custom server.

### Runtime worker environment

Enter these values on the existing frontend worker under **Environment Variables**. Copy the Supabase secret key and security values from the existing backend worker through Enhance. Keep them out of the GitHub build configuration, browser variables and repository.

```dotenv
NODE_ENV=production
PORT=3000
NEXT_TELEMETRY_DISABLED=1
NEXT_PUBLIC_SITE_URL=https://webaiservices.com
NEXT_PUBLIC_API_URL=
WEB_ORIGIN=https://webaiservices.com
TRUST_PROXY_HOPS=1
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
SUPABASE_SECRET_KEY=YOUR_SUPABASE_SECRET_KEY
INTERNAL_API_KEY=YOUR_EXISTING_SERVER_ONLY_INTERNAL_API_KEY
IP_HASH_SALT=YOUR_EXISTING_SERVER_ONLY_IP_HASH_SALT

# Turnstile: see "Cloudflare Turnstile rollout" below before setting these.
# NEXT_PUBLIC_TURNSTILE_SITE_KEY=YOUR_SITE_KEY
# TURNSTILE_SECRET_KEY=YOUR_TURNSTILE_SECRET
# TURNSTILE_REQUIRED=true
# Optional error monitoring (startup never depends on it).
# SENTRY_DSN=YOUR_SENTRY_DSN
# Copy these if already configured.
# NEXT_PUBLIC_SANITY_PROJECT_ID=YOUR_EXISTING_PROJECT_ID
# NEXT_PUBLIC_SANITY_DATASET=production
# NEXT_PUBLIC_SANITY_API_VERSION=2026-11-01
# SANITY_API_READ_TOKEN=YOUR_EXISTING_SERVER_ONLY_SANITY_READ_TOKEN
# SANITY_REVALIDATE_SECRET=YOUR_EXISTING_SERVER_ONLY_WEBHOOK_SECRET
```

Match the public settings in both environments. Carry over any additional contact, legal name or CMS settings currently used by the site. The startup script sets the server-side `API_URL` to `http://127.0.0.1:3000` (or the configured `PORT`). The loopback URL keeps Next.js Server Actions and CRM requests inside the worker. Behind Enhance, the public site URL and the proxy's forwarded HTTPS scheme keep auth redirects on `https://webaiservices.com`. `TRUST_PROXY_HOPS=1` assumes Enhance is the single trusted hop immediately before Node. Confirm the hop count if the proxy chain differs.

Email variables are optional for startup and enquiry storage. Existing delivery settings may be carried over if already in use.

At startup the worker log lists configuration problems by variable name (values are never printed): `[env] … ` lines at error level for malformed values or missing production security settings (`INTERNAL_API_KEY`, `IP_HASH_SALT`), and at warning level for optional integrations that are off. They never stop the process. Fix every error-level line.

The startup script also resolves each visitor's IP once, using `TRUST_PROXY_HOPS` exactly as Express does, and passes it to Next.js in a header it overwrites on every request. Sign-in and password-reset rate limits therefore cannot be bypassed with a forged `X-Forwarded-For`.

### Cloudflare Turnstile rollout

Turnstile protects the quote, contact and careers forms (the newsletter relies on rate limits). The API runs in one of four modes, chosen from its environment:

| Mode | When | Effect |
| --- | --- | --- |
| `enforce` | `TURNSTILE_SECRET_KEY` set | Every protected submission needs a token that Cloudflare accepts, issued for an allowed hostname and the form's action (`quote`, `careers`). Cloudflare unreachable → 503 "try again". |
| `monitor` | Production, no secret, `TURNSTILE_REQUIRED` unset | Submissions accepted; honeypot, timing and rate limits apply; a `[turnstile] NOT ENFORCED` warning is logged at most every 10 minutes. |
| `misconfigured` | `TURNSTILE_REQUIRED=true`, no secret | Submissions rejected with 503. Protection was promised and is missing. |
| `off` | Development and tests without a secret | Not checked. |

1. **Cloudflare dashboard → Turnstile → Add widget.** Widget mode **Managed**. Hostnames: `webaiservices.com` and `www.webaiservices.com` (add `localhost` only on a separate development widget). Copy the site key and the secret key.
2. **Build-time (site key).** Add `NEXT_PUBLIC_TURNSTILE_SITE_KEY='…'` to `$HOME/webaiservices-build.env` and deploy. The key is embedded in the browser bundle at build time, so a rebuild is required; a worker restart is not enough. Check that `/get-quote` shows the Turnstile widget.
3. **Runtime (secret).** Only after the new build is live, add `TURNSTILE_SECRET_KEY` (and the same `NEXT_PUBLIC_TURNSTILE_SITE_KEY`) to the worker's Environment Variables and restart. Enforcement starts immediately. Order matters: a secret without a site key in the build rejects every submission, because browsers send no token.
4. **Lock it in.** Set `TURNSTILE_REQUIRED=true` on the worker and restart, so a later loss of the secret fails loudly instead of silently dropping protection.
5. **Verify manually.** Submit a labelled test enquiry from `/get-quote` in a normal browser window: it should succeed. Send the same JSON with `curl` and no `turnstileToken`: it should return 400 `spam_check_failed`. The worker log shows no `NOT ENFORCED` warning. If the site moves to another hostname, add it in Cloudflare or set `TURNSTILE_ALLOWED_HOSTNAMES` (comma-separated).

Rollback: remove `TURNSTILE_REQUIRED` and `TURNSTILE_SECRET_KEY` from the worker and restart. Forms return to monitor mode; no rebuild is needed.

### Optional error monitoring (Sentry)

Set `SENTRY_DSN` on the worker to report unexpected API errors. It is optional, and a Sentry outage or a bad DSN never stops startup. Events carry the error, stack and route only: no request bodies, cookies, query strings, auth or IP headers, and no user details beyond an internal ID.

### Cutover

1. In **Websites → webaiservices.com → GitHub**, record the last working revision, deployment, build command and build-time settings. In **Advanced → Worker processes**, record both workers' settings. Keep secrets in Enhance. Pause automatic deploys while changing the configuration.
2. Put the port-4000 backend worker in **Manual**. If it is running, stop it in Enhance and verify it stays stopped. Keep its worker configuration available for rollback. The frontend worker continues serving the current page on port 3000.
3. Set the GitHub build command above and deploy the approved revision. Enhance leaves `deploys/current` pointing at the old release if the build fails. Once the build succeeds, verify that the new release contains `backend/dist/app.js` and `frontend/.next/BUILD_ID`. Enhance may restart automatic workers when it switches the release. Plan a short window between this switch and the next step because the new browser build expects the API at the same origin.
4. On the existing frontend worker, save the runtime variables and use these settings.

   | Enhance setting | Value |
   | --- | --- |
   | Node.js version | `24.23.0` |
   | Working directory | `deploys/current` |
   | Startup command | `node --enable-source-maps frontend/production-server.mjs` |
   | Start mode | Automatic |
   | HTTP proxy | On |
   | WebSocket proxy | Off |
   | Proxy path | `/` |
   | Proxy port | `3000` |

5. Start or restart the worker and open **View logs**. Expect `WebAIServices listening on 0.0.0.0:3000 (PID …)`. Check `https://webaiservices.com/health` for `data.status: "up"`, open the homepage and `/get-quote`, and confirm `/contact` redirects there. Submit a labelled test enquiry and check its record and linked lead in the CRM. Verify team sign-in and an authorized CRM page. Restart the worker once and repeat the health check.
6. After cutover, leave the backend worker in Manual and stopped. Re-enable automatic GitHub deploys if desired after verifying the release.

### Rollback

If the combined startup fails, switch the frontend worker to Manual while restoring its saved startup command and environment. Restore the saved GitHub build settings and redeploy the last working tag or revision, or select that release if your panel offers a restore option. Confirm `deploys/current` points to the intended release before returning the frontend worker to Automatic. Restore the backend worker's prior mode and proxy settings only if that prior deployment used a working separate backend. Verify the homepage and, if the prior deployment supported submissions, the previous enquiry path.

If the serial build or the one-worker startup still hits the shared container limit, retain the last working release. The build setting reduces concurrency, and one worker reduces runtime overhead. Hosting.com still enforces its process and thread limit.

### Local production smoke test

Run `npm run build` followed by `npm run test:hosting`. The smoke test starts the actual combined entry point on a local port, without live credentials, and checks the frontend, auth callbacks, Next.js API routing and Express guards. The same entry point can be started locally with `npm run start:hosting`. Use `node --enable-source-maps frontend/production-server.mjs` in Enhance to start Node directly.

### CRM sign-in and publishable key rotation

The CRM login action, Next.js session proxy and Express token verification read Supabase authentication settings from the worker at runtime. The worker's `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` take precedence over the legacy `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` names. Keep the same project and public values in the build file for browser configuration. Older builds could freeze the value in the Server Action during `next build`, so a worker restart alone could leave an older action using a revoked key. [Next.js environment variables](https://nextjs.org/docs/app/guides/environment-variables)

1. In the website home folder, update `webaiservices-build.env` with the Supabase project URL and the publishable key that passed the direct REST check. Use UTF-8 with LF line endings for the shell-sourced file. The template above uses shell quotes.
2. In **Advanced → Worker processes → active port-3000 worker → Environment Variables**, set the same URL and key. Paste plain values into the panel fields. Set `CRM_AUTH_DIAGNOSTICS=1` temporarily: it logs successful password sign-ins and adds the project host and key fingerprint to sign-in log lines. It is off by default; failed sign-ins always log the provider status and a recognized error code. The existing startup command and GitHub build command above apply.
3. Deploy the approved revision in **Websites → webaiservices.com → GitHub**. Verify the latest successful deployment is that revision and both build steps completed. Confirm the active worker loaded the release from `deploys/current`. Restart it if it has yet to pick up the release or the runtime settings.
4. Open `https://webaiservices.com/login` in a private browser window and sign in once. In **View logs**, find `[crm-auth] password_sign_in_succeeded` or `password_sign_in_failed`. With diagnostics on, compare `projectHost` and the 12-character `keyFingerprint` with the tested project and key. A failure also includes the provider's HTTP status, recognized error code, and a sanitized message. A missing provider code appears as `null`. Turn off `CRM_AUTH_DIAGNOSTICS` after verification.

To print only fingerprints, run the following from the website's SSH shell. It compares the key in the build environment file with opaque publishable keys found in the currently deployed server chunks. The source file should contain the known-good key before the comparison. The fingerprint in the worker's login log identifies the exact key the SDK used.

```sh
cd "$HOME/deploys/current"
node - <<'NODE'
const fs = require("node:fs");
const path = require("node:path");
const { parseEnv } = require("node:util");
const { createHash } = require("node:crypto");
const fingerprint = (value) => createHash("sha256").update(value).digest("hex").slice(0, 12);
const key = parseEnv(fs.readFileSync(path.join(process.env.HOME, "webaiservices-build.env"), "utf8"))
  .NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
const serverDir = "frontend/.next/server";
const fingerprints = new Set();
for (const file of fs.readdirSync(serverDir, { recursive: true })) {
  if (!file.endsWith(".js")) continue;
  for (const [value] of fs.readFileSync(path.join(serverDir, file), "utf8").matchAll(/\bsb_publishable_[A-Za-z0-9_-]{20,100}\b/g)) {
    fingerprints.add(fingerprint(value));
  }
}
console.log("Build ID", fs.readFileSync("frontend/.next/BUILD_ID", "utf8").trim());
console.log("Configured build key fingerprint", key ? fingerprint(key) : "missing");
console.log("Fingerprints in deployed server chunks", [...fingerprints]);
NODE
```

After sign-in, **Dashboard → Settings → Your account** should show **Admin** for the administrator. If password sign-in succeeds and the dashboard denies access, check the profile attached to the current Supabase Auth user ID with this read-only query in the Supabase SQL Editor. A deleted and recreated user has a new ID. The CRM requires an active profile with a role on that ID.

```sql
select u.id as auth_user_id, p.id as profile_id, p.role, p.is_active
from auth.users as u
left join public.profiles as p on p.id = u.id
where lower(u.email) = lower('YOUR_CRM_EMAIL');
```

The expected admin row has matching IDs, `role = 'admin'`, and `is_active = true`.

References: [Enhance GitHub deployment and release behavior](https://enhance.com/docs/github-deploy/github-deploy-on-enhance), [Enhance workers](https://enhance.com/docs/website-tools/worker-processes), [Next.js custom servers](https://nextjs.org/docs/app/guides/custom-server).

## 1. Supabase

1. Create a project at supabase.com (one for staging, one for production). Choose the region closest to most clients.
2. **Apply migrations** with the Supabase CLI:
   ```bash
   npx supabase login
   npx supabase link --project-ref <project-ref>
   npx supabase db push          # applies supabase/migrations/*.sql in order
   ```
   Do **not** run `supabase/seed.sql` against production — it is development data.
3. **Auth settings** (Dashboard → Authentication):
   - *Sign In / Providers → Email*: enabled. **Allow new users to sign up: OFF** (accounts are invitation-only; the
     database also gives no role to users without an invitation).
   - *URL configuration*: Site URL = `https://yourdomain.com`; add `https://yourdomain.com/auth/confirm` to redirect URLs.
   - *Email templates*: in **Invite user** and **Reset password**, link to
     `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite&next=/auth/set-password`
     (use `type=recovery` for the reset template).
   - Configure custom SMTP (you can use Resend's SMTP) so auth emails come from your domain.
4. Copy keys (Project Settings → API): on the web app, URL → `NEXT_PUBLIC_SUPABASE_URL` and publishable key →
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; on the API, the same values as `SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY`,
   plus secret key → `SUPABASE_SECRET_KEY` (API only).
5. Regenerate types after schema changes:
   `npx supabase gen types typescript --linked > shared/src/types/database.ts`.

### First admin account

Invitations are created from the dashboard by an admin, so the first admin is bootstrapped once in SQL
(Dashboard → SQL editor), then invited:

```sql
insert into public.team_invitations (email, full_name, role)
values ('anant@yourdomain.com', 'Anant', 'admin');
```

Then Authentication → Users → *Invite user* with the same email. Accepting the email creates the user; the
`on_auth_user_created` trigger reads the invitation and assigns the admin role. Every later teammate is invited from
**Dashboard → Settings → Invitations** (role chosen there).

## 2. Sanity

1. `npx sanity@latest login`, then create a project at sanity.io/manage (dataset `production`; create `staging` too).
2. Set `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` on the web app, and `SANITY_PROJECT_ID`,
   `SANITY_DATASET` on the API (it checks that a job opening is still open).
3. CORS origins (API → CORS): add `http://localhost:3000` and your production URL **with credentials allowed** (the
   Studio runs at `/studio`).
4. Seed initial content: `npm run sanity:seed -w @agency/frontend`, then from `frontend` run
   `npx sanity dataset import sanity/seed/seed.ndjson production`.
5. Webhook (API → Webhooks): URL `https://yourdomain.com/api/revalidate`, trigger on create/update/delete, projection
   `{_type, "slug": slug.current}`, secret = `SANITY_REVALIDATE_SECRET`.
6. Optional preview: create a Viewer token → `SANITY_API_READ_TOKEN`.

Details for editors: [CMS_GUIDE.md](CMS_GUIDE.md).

## 3. Email (Resend)

1. Add and verify your domain in Resend (DNS records via Cloudflare).
2. On the API: `RESEND_API_KEY`, `EMAIL_FROM="WebAIServices <hello@yourdomain.com>"`,
   `SALES_NOTIFICATION_EMAILS=sales@yourdomain.com,anant@yourdomain.com`.
3. Delivery outcomes are stored on each enquiry (`confirmation_email_status`, `notification_email_status`) and shown in
   Dashboard → Enquiries.

## 4. Cloudflare Turnstile

Create a widget (Managed mode) for your domain → `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (web, build time) and
`TURNSTILE_SECRET_KEY` (API, runtime). Follow the order in [Cloudflare Turnstile rollout](#cloudflare-turnstile-rollout):
site key first, then the secret, then `TURNSTILE_REQUIRED=true`.

## 5. API (Render / Railway / Fly)

1. Create a Node 20.9+ web service from the repository root.
   - Build: `npm ci && npm run build -w @agency/backend` (esbuild bundles to `backend/dist/server.js`).
   - Start: `npm start -w @agency/backend`. Health check: `GET /health`.
2. Add the variables from `backend/.env.example` (one service per environment). Set `WEB_ORIGIN` to the web app's
   origin(s), comma-separated (CORS allowlist); generate `IP_HASH_SALT` and `INTERNAL_API_KEY`
   (`openssl rand -hex 32`); set `TRUST_PROXY_HOPS` to the number of proxies in front of the API.
3. Note the public URL, e.g. `https://api.yourdomain.com`.

## 6. Vercel (web app)

1. Import the GitHub repository; framework preset **Next.js**, **Root Directory `frontend`** (workspace dependencies
   are installed from the repository root).
2. Add the variables from `frontend/.env.example` for *Production* and *Preview* (preview → staging API, Supabase and
   Sanity). Set `NEXT_PUBLIC_API_URL` (public API URL, also allowed in the CSP), `API_URL` (URL the server uses; may be
   private) and the same `INTERNAL_API_KEY` as the API.
3. Set `NEXT_PUBLIC_SITE_URL` to the canonical URL.
4. Deploy. `robots.txt` only allows indexing on the production environment (`VERCEL_ENV=production`).

## 7. Custom .com domain with Cloudflare DNS

1. Buy the domain (any registrar) and add it to Cloudflare; switch the registrar's nameservers to Cloudflare's.
2. In Vercel → Project → Domains, add `yourdomain.com` and `www.yourdomain.com` (redirect www → apex or the reverse).
3. In Cloudflare DNS add the records Vercel shows (typically `A @ 76.76.21.21` and `CNAME www cname.vercel-dns.com`).
   Set them to **DNS only** (grey cloud) so Vercel can issue certificates, or follow Vercel's guide for proxied setups.
4. Optionally point `api.yourdomain.com` at the API host (CNAME as the host instructs).
5. Update `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_API_URL`, the API's `WEB_ORIGIN` and `SITE_URL`, the Supabase Site
   URL/redirects, Sanity CORS and the Sanity webhook URL.

## 8. Analytics, Search Console, monitoring

- `NEXT_PUBLIC_GA_MEASUREMENT_ID` — GA4 loads only after a visitor accepts analytics cookies.
- Google Search Console: verify with the HTML-tag method → `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`; submit
  `https://yourdomain.com/sitemap.xml`.
- Sentry (optional): `NEXT_PUBLIC_SENTRY_DSN` on the web app and `SENTRY_DSN` on the API (events exclude cookies,
  sensitive headers, bodies, query strings and user details).

## 9. Before launch checklist

- [ ] Set real contact email/phone/scheduling URL (or leave empty to hide).
- [ ] Have the legal pages reviewed (they are templates).
- [ ] Review the CodeInterview landing page: it shows usage figures the portfolio does not repeat.
- [ ] `npm run check`, `npm run build`, `BASE_URL=https://staging… npm run test:e2e`.
- [ ] `GET https://api…/health` returns `up`; a browser form post from the site is not blocked by CORS.
- [ ] Submit a real quote on staging and confirm both emails and the dashboard entry.
