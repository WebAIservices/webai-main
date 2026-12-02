# Project status (2026-11-30)

## Done and verified
| Area | Verification |
| --- | --- |
| Public site: 157 routes (home, 20 services, 34 technologies, 14 industries, portfolio, blog, company, careers, contact, quote, legal) | Production build; screenshots at 1440 / 768 / 390 — no console errors, no horizontal overflow |
| Monorepo split: `frontend` (Next.js) + `backend` (Express 5, `/v1`) + `shared` | Production builds of both apps succeed; Playwright e2e runs against both servers |
| Quote / contact / newsletter / careers APIs (validation, honeypot, timing, rate limits, Turnstile hook) | Unit and supertest HTTP tests; e2e quote flow; browser check that the contact form posts to `localhost:4000/v1/contact` |
| Database: migrations, RLS for 3 roles, audit log, enquiry→lead function, rate limiter | 17 PGlite tests (real Postgres) |
| CRM: leads (table, Kanban, notes, follow-ups, CSV import/export), enquiries, meetings, proposals, clients, projects, tasks, payments, settings/invitations | Demo mode in browser for all 3 roles; create flows; CSV export; sales denied payments; supertest checks of auth, roles, CORS, validation and spam checks |
| SEO: metadata, sitemap, robots, JSON-LD, OG images, real 404s | e2e tests |
| Quality gates | `tsc` clean for frontend, backend and shared; ESLint 0 errors (2 pre-existing warnings) plus a frontend rule blocking `resend` / `@supabase/supabase-js` imports; unit tests frontend 8/8 and backend 32/32; DB RLS 17/17; Playwright e2e 19/19 |

## Needs credentials (code written, not live-tested)
Supabase (real auth, RLS through PostgREST, invitation emails), hosted API deployment (CORS/`INTERNAL_API_KEY` between hosts), Sanity Studio + webhook revalidation, Resend delivery, Turnstile, GA4, Sentry, Calendly embed. See DEPLOYMENT_GUIDE.md.

## Open items
- Temporary brand "Tessera Labs" — replace and trademark-check before launch.
- Legal pages are templates — legal review required.
- Restaurant demo (ananteats.vercel.app) never leaves its loading screen; listed without a live link.
- CodeInterview's own landing page shows unverified usage figures (10K+ users etc.); our screenshot is cropped above them — consider removing them at source.
- Spec link `github.com/anantq2/ai-compiler` 404s; the site uses `anantq2/ai-based-compiler`.
- Static CSP allows inline scripts (trade-off for static pages; see SECURITY.md).
- Sanity CLI transitive advisories (dev tooling only).
