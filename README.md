# WebAIServices

Website and CRM for WebAIServices, a founder-led software studio. An npm-workspaces monorepo:

| Workspace | What it is |
| --- | --- |
| `frontend` | Next.js 16 (App Router, Cache Components): public site, CRM dashboard UI, embedded Sanity Studio |
| `backend` | Express 5 API (`/v1/*`, `/internal/*`, `/health`): every write, every server secret, business rules |
| `shared` | `@agency/shared`: Zod schemas, types, permission matrix, site config, taxonomy |
| `supabase/` | SQL migrations (Postgres + RLS), applied with the Supabase CLI |

## Run locally

```sh
npm ci
npm run dev            # Next.js on :3000, Express on :4000
```

Everything is optional in development. Without Supabase the API runs in demo mode with a local JSON store
(`backend/.data/`), and the CRM offers demo identities. Copy `frontend/.env.example` and `backend/.env.example` to
`.env.local` in each workspace to connect real services.

## Production

One Node.js process serves everything on port 3000, which suits Hosting.com / Enhance process limits:

```sh
WEB_BUILD_SERIAL=1 npm run build                      # backend bundle, then the Next.js build
node --enable-source-maps frontend/production-server.mjs
```

`production-server.mjs` sends `/v1/*`, `/internal/*` and `/health` to Express and everything else (including Next.js
`/api/*`) to Next.js. No Redis, extra workers or background processes. Optional integrations (Resend, Turnstile,
Sentry, Sanity, analytics) switch off when their variables are missing, and the startup log names any configuration
problem. Full steps, environment variables, Turnstile rollout and rollback: [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md).

## Checks

```sh
npm run typecheck && npm run lint && npm test   # unit tests (frontend + backend)
npm run test:db                                 # RLS and SQL functions on PGlite (real Postgres, in memory)
npm run test:e2e                                # Playwright against the dev servers
npm run build && npm run test:hosting           # starts the real production entry point locally
```

CI (`.github/workflows/ci.yml`) runs all of these plus `npm audit --omit=dev --audit-level=critical`.

## Documentation

- [Architecture](docs/ARCHITECTURE.md): single-process layout, rendering, content, auth / RBAC / RLS, portfolio routing
- [Security](docs/SECURITY.md): controls, rate limits, client IP handling, CSP trade-off
- [Deployment](docs/DEPLOYMENT_GUIDE.md): Enhance setup, environment variables, Turnstile, Sentry, rollback
- [Database schema](docs/DATABASE_SCHEMA.md) · [API](docs/API_DOCUMENTATION.md) · [CMS guide](docs/CMS_GUIDE.md)
- [Project status](docs/PROJECT_STATUS.md)
