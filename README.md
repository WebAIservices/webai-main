# Tessera Labs — agency website, CMS and CRM

> "Tessera Labs" is a **temporary brand name**. Every brand string lives in
> [`shared/src/config/site.ts`](shared/src/config/site.ts); the logo is
> [`frontend/src/components/brand/logo.tsx`](frontend/src/components/brand/logo.tsx).

A production-ready platform for a software development studio:

- **Public website** — home, 20 service pages, 34 technology pages, 14 industry pages, portfolio and case studies,
  blog, company pages, careers, contact, a multi-step quote form, legal pages.
- **CMS** — Sanity Studio embedded at `/studio`, with structured schemas for every content type. Without Sanity
  credentials the site renders the typed local content in `frontend/src/content/`, which is also what the seed script imports.
- **Backend API** (`backend`) — Express 5 + TypeScript REST API under `/v1`, Supabase Postgres with Row Level
  Security, Resend email, Cloudflare Turnstile, Postgres-backed rate limiting. The Next.js app calls it from thin
  server actions; it holds every server secret.

The repository is an npm-workspaces monorepo:

| Workspace | Contents |
| --- | --- |
| `frontend` (`@agency/frontend`) | Next.js frontend: pages, components, Sanity Studio, dashboard UI, server actions that call the API |
| `backend` (`@agency/backend`) | Express backend on port 4000: public form and CRM endpoints, email, rate limiting |
| `shared` (`@agency/shared`) | Zod schemas, types, permissions, site config, taxonomy, DTOs, demo members |
| `supabase/` | SQL migrations and development seed |
- **Internal CRM** at `/dashboard` — leads (table + Kanban, notes, CSV import/export), enquiries, follow-ups, meetings,
  proposals, clients, projects with milestones and members, tasks, payments, team invitations and an audit log, with
  three roles (Admin, Sales, Operations) enforced in the UI, on the server and in Postgres RLS.

## Quick start

Requirements: Node.js 20.9+ (developed on Node 24), npm.

```bash
npm install
cp frontend/.env.example frontend/.env.local   # every value is optional for local development
cp backend/.env.example backend/.env.local
npm run dev                  # web on http://localhost:3000, API on http://localhost:4000
```

With no credentials configured, `npm run dev` gives you:

| Area | Behaviour without credentials (development only) |
| --- | --- |
| Content | Local typed content from `frontend/src/content/` |
| Forms | Saved by the API to `backend/.data/*.json` (git-ignored); the success page says so; no email is sent |
| Dashboard | **Demo mode**: `/login` offers three demo roles over fictional data in `backend/.data/crm-*.json` |
| Studio | `/studio` explains which variables to set |

None of these fallbacks can run in a production build (`NODE_ENV=production`): forms return HTTP 503 with an honest
message and the dashboard requires Supabase.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | API (tsx watch) and web (Next.js, Turbopack) together via `concurrently` |
| `npm run dev:web` / `npm run dev:api` | One app only |
| `npm run build` / `npm start` | Production build / start of both apps (API bundled with esbuild to `backend/dist/server.js`) |
| `npm run typecheck` | `tsc --noEmit` (strict) in every workspace |
| `npm run lint` | ESLint (Next.js core-web-vitals + TypeScript + React Compiler rules) |
| `npm test` | Unit tests (Vitest) in web and API, including supertest HTTP tests of the API |
| `npm run test:db` | Migrations + RLS policy tests on PGlite (real Postgres in WASM), in `backend/tests/db` |
| `npm run test:e2e` | Playwright end-to-end tests against both servers (uses local Chrome; `BASE_URL` to target a running server) |
| `npm run check` | typecheck + lint + unit + database tests |
| `npm run sanity:seed -w @agency/frontend` | Writes `sanity/seed/seed.ndjson` from local content for `npx sanity dataset import` |
| `npm run screenshots:projects -w @agency/frontend` | Re-captures real screenshots of live portfolio projects |

Visual QA helpers (in `frontend`): `node scripts/screenshot.mjs --out <dir> --viewports desktop,tablet,mobile / /services …` and
`node scripts/dashboard-screenshots.mjs <dir> <Anant|Utkarsh|Shubham> 1440 /dashboard …` (demo mode).

## Documentation

| Document | Contents |
| --- | --- |
| [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) | Reference analysis, assumptions, sitemap, design system, phases |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How the system fits together and why |
| [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) | Tables, relationships, RLS matrix, functions, audit logging |
| [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md) | Every endpoint, auth, schemas, status codes, rate limits |
| [docs/CMS_GUIDE.md](docs/CMS_GUIDE.md) | Managing content in Sanity (written for non-developers) |
| [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) | Supabase, Sanity, Resend, Turnstile, Vercel, API host, domain, invitations |
| [docs/SECURITY.md](docs/SECURITY.md) | Security model, headers, CSP trade-offs, known advisories |
| [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md) | What is done, verified, and still open |

## Tech stack

Next.js 16 (App Router, Cache Components, Turbopack) · React 19 · TypeScript (strict) · Tailwind CSS 4 · shadcn/ui on
Radix · Motion · GSAP (one hero animation) · React Hook Form + Zod 4 · Express 5 + Helmet · Supabase (Postgres, Auth, RLS) · Sanity 6 +
next-sanity · Resend · Cloudflare Turnstile · Sentry (optional) · Vitest · supertest · Playwright · PGlite.
