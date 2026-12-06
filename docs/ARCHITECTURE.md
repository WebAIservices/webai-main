# Architecture

## Overview

Production (Hosting.com with Enhance) runs **one Node.js process** on port 3000:

```mermaid
flowchart LR
  Visitor[Visitor browser] -->|HTTPS| Enhance[Enhance reverse proxy]
  Team[Team browser] -->|HTTPS, cookie session| Enhance
  Enhance -->|HTTP :3000| Server[frontend/production-server.mjs]
  subgraph Worker[One Node.js worker]
    Server -->|/v1/*, /internal/*, /health| API[Express app from backend/dist/app.js]
    Server -->|everything else, incl. /api/*| Next[Next.js]
    Next -->|server actions: http://127.0.0.1:3000, Bearer token| API
  end
  Next -->|sign-in session only| Supabase
  Next -->|GROQ, tagged cache| Sanity[(Sanity Content Lake)]
  API -->|supabase-js as user — RLS| Supabase[(Supabase Postgres + Auth)]
  API -->|secret key: forms, rate limits, invites| Supabase
  API -.->|optional: email| Resend
  API -.->|optional: token check| Turnstile[Cloudflare Turnstile]
  API -.->|optional: errors| Sentry
  Sanity -.->|webhook → /api/revalidate| Next
```

No extra workers, background processes or Redis are needed: rate limits live in Postgres (in memory when Supabase is
absent in development), post-response email runs in the same process, and every optional integration switches off
when its variables are missing. Enhance limits processes and threads per container, which is why the build runs with
`WEB_BUILD_SERIAL=1` and the API is not a second worker. In local development the two apps still run separately
(`npm run dev`: Next.js on 3000, Express on 4000).

The repository is an npm-workspaces monorepo with two deployable apps. `frontend` renders pages and the dashboard UI;
`backend` (Express 5, port 4000) owns every write, every server secret and the business rules. `shared`
(`@agency/shared`) holds what both need: Zod schemas, types, the permission matrix, site config, taxonomy, DTOs and
demo members. Migrations stay in `supabase/` at the root.

On Hosting.com, [the combined production server](DEPLOYMENT_GUIDE.md#hostingcom-mini-in-with-enhance) runs both apps in one Node.js worker on port 3000. It dispatches API paths directly to the existing Express app, with the remaining requests served by Next.js. Next.js calls Express over the same worker's loopback address for server-side requests. Before handing a request to Next.js it resolves the client IP with the API's proxy-hop rule and sets `x-webai-client-ip` (discarding any client-sent copy), so sign-in rate limits see the same address the API does. Importing `backend/dist/app.js` also loads the environment report and the optional Sentry setup.

## Rendering model

- **Cache Components** is on (the Next.js 16 default for new apps). Content getters in `frontend/src/lib/content/` use
  `'use cache'` with `cacheLife('hours')` and `cacheTag(<sanity type>)`; the Sanity webhook calls
  `revalidateTag(tag, 'max')` so edits appear without a deploy.
- **Marketing pages** prerender to static HTML. Dynamic templates (`/services/[slug]`, `/technologies/[slug]`, …)
  use `generateStaticParams` for every known slug and read `params` inside `<Suspense>`, so Partial Prefetching can
  show the App Shell instantly on navigation.
- **Unknown taxonomy slugs** are rewritten by `frontend/src/proxy.ts` to a real 404 (not a soft 404).
- **Dashboard and Studio** render per request (`connection()` marker in their layout/page).
- **Client JavaScript** is limited to interaction: header menus, forms, filters, the hero diagram, the studio
  animation, the portfolio slideshow, project cards and dashboard controls. Everything else is Server Components.
- **Progressive enhancement:** animated content is visible in the server HTML. Scroll reveals
  (`frontend/src/hooks/use-scroll-reveal.ts`) only hide content after hydration, and only while it is still below the
  fold, so pages read correctly without JavaScript and hydration matches. Looping animations stop while off-screen or
  while the tab is hidden (`use-page-visible.ts`), and respect reduced motion.

## Content layer

`frontend/src/lib/content/index.ts` is the only API pages use. Each getter asks Sanity (`src/lib/sanity/fetchers.ts`)
and falls back to `src/content/*` when Sanity is unconfigured or returns nothing. Both sources produce the types in
`src/types/content.ts` (paths relative to `frontend`). Blog bodies are Portable Text in Sanity; local articles are a
markdown subset converted by `src/lib/content/markdown.ts`, so one renderer serves both.
**Portfolio routing:** project cards, the home slideshow and the header teaser link straight to each project's live
site (`projectHref()`: live URL, else source code), opening in a new tab. Old `/portfolio/<slug>` URLs answer with a
permanent redirect (308) to the same target; unknown slugs are 404. Category pages (`/portfolio/category/<slug>`) stay.
`/portfolio/case-studies` exists but is hidden from navigation and the sitemap and is `noindex` until projects have full
write-ups. Each project's `kind` (`website-review`, `founder-project`, `client-project`, `concept`) is shown as a badge.
`@agency/shared/content/taxonomy` is the single list of service, technology, industry and category slugs; navigation,
sitemap, cross-links, CMS options, the 404 proxy and API validation derive from it.

## Data and authorization

Three layers, each sufficient on its own for the rule it owns:

1. **`frontend/src/proxy.ts`** refreshes the Supabase session (verified with `getClaims()`) and redirects signed-out
   visitors away from `/dashboard`. The web app uses Supabase SSR only for this sign-in session.
2. **API checks** — dashboard pages and server actions (`frontend/src/features/*/actions.ts`) are thin wrappers that
   call the API through `frontend/src/lib/api/{server,crm,actions,client}.ts`, forwarding
   `Authorization: Bearer <supabase access token>`. The API's `authenticate` middleware
   (`backend/src/lib/auth/session.ts`) verifies it with `getClaims()`, loads the active profile and builds a
   per-request Supabase client carrying the token. Every route then calls `getCrm(permission)` against the matrix in
   `@agency/shared/lib/auth/permissions`. The web UI hides controls with the same `can()` function.
3. **Postgres RLS** (authoritative) — `supabase/migrations/*_rls_policies.sql`. The API queries Supabase with the
   *user's* token, so even a bug in layers 1–2 cannot read rows the role may not see.

The secret (service-role) key exists only in `backend` and is used only where no user acts: public form submission
(through the transactional `create_enquiry_with_lead` function), rate limiting and team invitations. A web ESLint rule
blocks importing `resend` and `@supabase/supabase-js` in the frontend (type imports allowed). Sign-in and password-reset
rate limits run in the web app via `POST /internal/rate-limit`, protected by the shared `INTERNAL_API_KEY`.

`backend/src/features/crm/gateway.ts` gives every feature the same small table API. In development without Supabase
the gateway is backed by a JSON store in `backend/.data` (`demoGateway`), and the web app sends the chosen demo
identity in an `X-Demo-Member` header instead of a token. Neither fallback runs in production.

## Public form pipeline

Browser forms use the website origin in the combined production deployment. Split deployments can set `NEXT_PUBLIC_API_URL` to an explicit API origin allowed by CORS and the CSP.
`guardPublicForm()` (`backend/src/lib/api/public-form.ts`): size-capped JSON → Postgres rate limit (hashed IP) → Zod
validation (shared with the browser via `@agency/shared`) → honeypot + timing heuristic → Turnstile verification. Then
`submitEnquiry()` saves first, and only afterwards (`runAfterResponse`, post-response) sends the confirmation and
internal notification emails, recording each delivery status on the enquiry row. An email failure therefore never
loses a saved enquiry and is visible in the dashboard.

## Key decisions

| Decision | Why |
| --- | --- |
| Separate Express API + thin Next.js server actions | Secrets and business rules live in one backend any client can call; the dashboard keeps server actions for CSRF-safe mutations |
| npm workspaces + `@agency/shared` | One source of truth for schemas, types and permissions in both apps |
| Postgres-backed rate limiting, no Redis | Works across instances without extra infrastructure |
| Local content fallback | The site is previewable and testable without credentials; the same data seeds Sanity |
| Static CSP (no nonces) | Nonces force every page to render dynamically; marketing pages stay static. See SECURITY.md |
| CV links instead of file uploads | Removes an upload attack surface; can be replaced by Supabase Storage with signed URLs |
| Typographic covers instead of mock screenshots | Projects without a public UI are never shown with fabricated imagery |
| Motion and CSS only, no GSAP | The hero diagram's draw-in is a CSS `pathLength` animation, which also runs before hydration; one animation library is enough |

## Folder structure

```
frontend/src/
  app/(marketing)/   public pages (shared header/footer)      app/(auth)/, app/auth/confirm  sign-in & password
  app/dashboard/     CRM UI (per-request, noindex)            app/studio/ embedded Sanity Studio
  app/api/           draft-mode/*, revalidate (Sanity only)   proxy.ts  session refresh + 404 rewrites
  components/        ui (shadcn), layout, marketing, sections, forms, dashboard, seo
  hooks/             use-page-visible, use-scroll-reveal
  content/           typed local content                      features/ server actions that call the API
  lib/               api (API client), supabase (session), sanity, auth, security, seo, content
frontend/sanity/     Sanity schemas + seed                    frontend/scripts/ seed, screenshots
backend/src/
  server.ts, app.ts  entry point; Express app (Helmet, CORS, JSON limits, /health)
  routes/            public.ts, crm.ts, internal.ts
  features/          services, data gateway, demo store
  lib/               auth/session.ts, email, security, supabase admin, rate limiting, dev store
shared/src/ schemas, types, permissions, site config, taxonomy, DTOs, demo members
supabase/migrations/ SQL migrations
tests/e2e (Playwright) · frontend/tests/unit · backend/tests/{unit,db}
```
