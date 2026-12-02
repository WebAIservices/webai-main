# Deployment guide

The web app (`frontend`) runs on Vercel and the API (`backend`) on any Node host (Render, Railway, Fly), with
Supabase (database + auth), Sanity (content), Resend (email) and Cloudflare (DNS + Turnstile). Each app has its own
`.env.example` (`frontend/.env.example`, `backend/.env.example`); server secrets belong to the API only. Set up **two environments** — `staging` (Vercel preview + a separate Supabase project and Sanity dataset)
and `production`.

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
2. On the API: `RESEND_API_KEY`, `EMAIL_FROM="Tessera Labs <hello@yourdomain.com>"`,
   `SALES_NOTIFICATION_EMAILS=sales@yourdomain.com,anant@yourdomain.com`.
3. Delivery outcomes are stored on each enquiry (`confirmation_email_status`, `notification_email_status`) and shown in
   Dashboard → Enquiries.

## 4. Cloudflare Turnstile

Create a widget (Managed mode) for your domain → `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (web) and `TURNSTILE_SECRET_KEY`
(API). Without
them, forms rely on honeypot, timing and rate limits only.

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
- Sentry: `NEXT_PUBLIC_SENTRY_DSN` on the web app and `SENTRY_DSN` on the API (events exclude cookies, headers,
  bodies and user info).

## 9. Before launch checklist

- [ ] Replace the temporary brand in `shared/src/config/site.ts` and the logo
      (`frontend/src/components/brand/logo.tsx`); run a trademark check.
- [ ] Set real contact email/phone/scheduling URL (or leave empty to hide).
- [ ] Have the legal pages reviewed (they are templates).
- [ ] Review the CodeInterview landing page: it shows usage figures the portfolio does not repeat.
- [ ] `npm run check`, `npm run build`, `BASE_URL=https://staging… npm run test:e2e`.
- [ ] `GET https://api…/health` returns `up`; a browser form post from the site is not blocked by CORS.
- [ ] Submit a real quote on staging and confirm both emails and the dashboard entry.
