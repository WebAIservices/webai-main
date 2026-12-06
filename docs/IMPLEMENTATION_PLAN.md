# Implementation Plan

Status of each item is tracked in [PROJECT_STATUS.md](./PROJECT_STATUS.md). This file records the
plan, the decisions behind it, and the assumptions made where the brief left room.

## 1. Reference analysis (singsys.com) — what we keep, what we do better

| Area | Reference pattern | Our decision |
| --- | --- | --- |
| Taxonomy | Three axes: services, technologies, industries, each with landing pages cross-linked to portfolio | **Keep.** Same three axes, fully cross-linked (service ↔ technology ↔ industry ↔ project). |
| Mega menus | ~60 links in one technology menu, inconsistent between main site and blog | Curated, grouped menus with a one-line description per service group and an "all technologies" index page. One navigation config feeds header, footer, sitemap and mobile menu. |
| Facts | Team size / project counts contradict each other across pages | **No statistics at all** until real ones exist. One `site.ts` config is the single source of truth for company facts. |
| CTAs | Several buttons link to `#` or `javascript:`; generic "Let's Connect" everywhere | Every CTA has a real destination and page-specific wording. Lint rule in review: no `href="#"`. |
| Case studies | One paragraph, no problem/solution/results, stack as icons only | Structured case study template: overview → problem → solution → features → stack → architecture → challenges → outcomes → links. |
| Portfolio | No filters, load-more button | Path-based category pages (`/portfolio/category/[slug]`), statically generated, crawlable. |
| Forms | Two unrelated forms (4-field inline + service/budget/timeline quote form) | One progressive multi-step quote form + one short contact form, both server-validated. |
| Engagement models | Clear three-model explanation (fixed price, T&M, dedicated team) | **Keep** the concept; add "best for / not ideal for" and how billing works. |
| SEO | Location-stuffed titles, duplicate H1s on contact/quote | Unique titles/descriptions per page, one H1 per page, breadcrumbs + JSON-LD. |
| Trust | Logos, certifications, testimonials | We have none yet, so trust comes from transparency: real project write-ups with source links, a clear process, honest FAQs, named founders and their roles. Testimonials component exists but stays hidden until real approved quotes exist. |

## 2. Assumptions (documented decisions)

1. **Temporary brand: "Tessera Labs"** (historical: the site has since launched as **WebAIServices**) (a tessera is one tile of a mosaic — products assembled from
   well-made parts). Every brand string lives in `src/config/site.ts`. Run a trademark check before launch.
2. **No contact details are invented.** Email, phone, social links and scheduling URL come from
   environment variables; anything unset is hidden, never faked.
3. **Portfolio honesty.** The four real projects are personal/founder projects and are labelled
   "Founder project". Planned showcase projects are labelled "Concept" and are not published until
   built. Nothing is described as paid client work.
4. **The spec's AI Compiler GitHub URL (`anantq2/ai-compiler`) does not resolve.** The real repository is
   `anantq2/ai-based-compiler` with a live demo at `ai-based-compiler.vercel.app`; we link that.
   The Credit Approval System (`anantq2/Credit-Approval-System`) and Restaurant platform
   (`anantq2/Restaurant-App`, live at `ananteats.vercel.app`) also have public repositories, which we link.
5. **Content source.** Sanity is the source of truth in production. When Sanity is not configured, the
   site renders from typed local content in `src/content/` (the same content the seed script imports
   into Sanity). This keeps the public site previewable without credentials.
6. **Backend without credentials.** No Supabase/Resend/Turnstile credentials exist yet. In
   `next dev` only, form submissions fall back to a clearly labelled local development store and the
   dashboard offers a labelled demo mode. Both are hard-disabled in production builds
   (`NODE_ENV=production`), where missing credentials produce an explicit 503, never a fake success.
7. **Caching model.** Classic static generation + ISR (`generateStaticParams`, `revalidate`, tag-based
   on-demand revalidation from a Sanity webhook). Cache Components is not enabled: the marketing site
   is static content and the dashboard is fully dynamic, so the simpler model fits.
8. **Team roles**: Admin (Anant), Sales (Utkarsh), Operations (Shubham). Public sign-up disabled;
   accounts only through admin invitation backed by a `team_invitations` table.

## 3. Sitemap

```
/                                   Home
/services                           Services index (grouped)
/services/[slug]                    20 service pages (dynamic template)
/technologies                       Technologies index (grouped)
/technologies/[slug]                36 technology pages (dynamic template)
/industries                         Industries index
/industries/[slug]                  14 industry pages (dynamic template)
/portfolio                          All projects + category filters
/portfolio/category/[slug]          Category views (web-applications, ai-solutions, …)
/portfolio/case-studies             Projects with full case studies
/portfolio/[slug]                   Case study / project detail
/blog                               Articles + search + categories
/blog/[slug]                        Article (TOC, reading time, related, share)
/blog/category/[slug]               Category archive
/about                              About + mission & vision summary
/team                               Founding team
/mission-and-vision                 Mission, vision, principles
/methodology                        Development methodology (7 phases)
/why-choose-us                      Honest differentiators
/engagement-models                  Fixed price · Time & material · Dedicated team
/careers                            CMS job openings (empty state when none)
/careers/[slug]                     Job detail + application form
/contact                            Contact form, scheduling, FAQs
/get-quote                          Multi-step enquiry form
/get-quote/thank-you                Confirmation page
/legal/privacy-policy, /legal/terms-and-conditions, /legal/cookie-policy
/login                              Team sign-in (no public sign-up)
/auth/confirm, /auth/set-password   Invitation + password flows
/dashboard/**                       Internal CRM (noindex, authenticated)
/studio/**                          Embedded Sanity Studio (noindex)
/sitemap.xml, /robots.txt, /opengraph-image
```

## 4. Architecture

- **Next.js 16 App Router**, Server Components by default; client components only for interaction
  (menus, forms, filters, animations, dashboard widgets).
- **Route groups**: `(marketing)` shares header/footer; `(auth)` minimal chrome; `dashboard` own shell.
- **Content layer** `src/lib/content/` exposes typed getters (`getServices()`, `getProject(slug)`, …).
  Each getter queries Sanity (tagged fetch, ISR) when configured, otherwise local content.
- **Data layer** `src/features/*/` contains server-only data access through the Supabase server client
  (RLS enforced with the user's session). Public form routes use a server-only secret-key client after
  validation, Turnstile and rate limiting, calling a transactional SQL function.
- **Authorization** in three layers: `proxy.ts` (session refresh, redirect unauthenticated),
  server-side permission checks (`src/lib/auth/permissions.ts`), and Postgres RLS (authoritative).
- **Email**: `src/lib/email/` (Resend). Sending happens after the enquiry is committed; failures are
  recorded on the enquiry row and never roll back the save.
- **Observability**: Sentry enabled only when a DSN is configured.

## 5. Database design (Supabase Postgres)

Enums: `app_role (admin, sales, operations)`, `lead_status` (10 pipeline stages), `lead_source`,
`enquiry_type (quote, contact)`, `follow_up_status`, `project_status`, `task_status`,
`proposal_status`, `payment_status`, `meeting_status`.

Tables (UUID PKs, `created_at`/`updated_at`, FK constraints, indexes on every FK and filter column):
`profiles`, `team_invitations`, `enquiries`, `leads`, `lead_notes`, `lead_activities`, `follow_ups`,
`clients`, `projects`, `project_members`, `milestones`, `tasks`, `meetings`, `proposals`, `payments`,
`newsletter_subscribers`, `job_applications`, `audit_logs`, `rate_limits`.

Key functions: `current_app_role()`, `has_role(roles[])` (security definer, used by RLS),
`create_enquiry_with_lead(jsonb)` (service-role only, transactional), `hit_rate_limit(...)`,
audit triggers on leads/payments/profiles/proposals/clients. Full detail in
[DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md).

## 6. Design system

| Token | Value | Use |
| --- | --- | --- |
| Paper | `#FFFFFF`, `#F7F8FA` | Page and quiet section backgrounds |
| Ink | `#0B1120` | Dark sections, footer |
| Text | `#111827` / `#64748B` | Primary / secondary text |
| Blue | `#2563EB` | The single interactive accent: links, primary CTA, focus |
| Violet | `#7C3AED` | Used sparingly: diagram highlights, AI-related accents only |
| Lines | `#E5E7EB` / white 10% on ink | Hairline rules, grid lines |

- Type: **Space Grotesk** (display, tight tracking) + **Inter** (body) + **JetBrains Mono** for small
  technical labels (indices, metadata). Fluid type scale with `clamp()`.
- Layout: 12-column grid, 1240px max content width, hairline rules instead of boxed cards where
  possible; cards only where content is genuinely a unit (project, article).
- Radius: 6px controls, 12–16px panels. No pill-everything.
- Motion: short reveal on scroll (opacity + 12px), hover micro-interactions, one signature animated
  system diagram in the hero; everything disabled under `prefers-reduced-motion`.
- Imagery: no stock photos. Custom SVG diagrams, real project screenshots, typographic covers.

## 7. Phase checklist

- [ ] **Phase 1 — Planning**: reference analysis, workspace inspection, this plan, docs skeleton.
- [ ] **Phase 2 — Foundation**: Next.js/TS strict, Tailwind v4 tokens, shadcn/ui, fonts, folder
      structure, ESLint, Vitest, Playwright, `site.ts` config, primitives.
- [ ] **Phase 3 — Public website**: header + mega menus, mobile nav, footer, homepage (13 sections;
      testimonials hidden), services/technologies/industries templates, portfolio, company pages,
      contact + quote UI, legal pages.
- [ ] **Phase 4 — CMS**: Sanity schemas (14 types), embedded Studio, GROQ queries, draft mode,
      revalidation webhook, seed script, blog system.
- [ ] **Phase 5 — Backend**: migrations, enquiry/quote/newsletter/careers APIs, Turnstile, rate
      limiting, Resend emails, failure-safe persistence.
- [ ] **Phase 6 — CRM**: auth + invitations, RBAC + RLS, dashboard stats, leads (table + kanban, notes,
      activities, CSV import/export), follow-ups, clients, projects/tasks/milestones, meetings,
      proposals, payments, settings.
- [ ] **Phase 7 — SEO & performance**: metadata, sitemap, robots, JSON-LD, OG images, analytics with
      consent, CSP/security headers.
- [ ] **Phase 8 — Testing & deployment**: unit, RLS tests (PGlite), Playwright e2e + responsive
      screenshots, production build, deployment docs.
