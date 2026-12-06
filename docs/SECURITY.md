# Security

## Model

| Concern | Control |
| --- | --- |
| Authentication | Supabase Auth, email + password, invitation-only (public sign-up disabled in Auth settings; the DB assigns no role without an invitation). Sessions in HTTP-only cookies via `@supabase/ssr` (web app, sign-in only), verified with `getClaims()` in `proxy.ts`. The web server forwards the access token to the API as `Authorization: Bearer`; the API verifies it with `getClaims()` (`backend/src/lib/auth/session.ts`). |
| Authorization | Three layers: proxy redirect, API permission matrix (`@agency/shared/lib/auth/permissions`), Postgres RLS (authoritative; the API queries with a per-request client carrying the user's token; tested in `backend/tests/db/rls.test.ts`). Role / active-status changes are admin-only, enforced by a trigger. |
| Secrets | The Supabase secret key, Resend key, Turnstile secret and IP salt live only in the API. The web app holds only `NEXT_PUBLIC_*` values plus server-only Sanity tokens and `INTERNAL_API_KEY`; an ESLint rule blocks importing `resend` and `@supabase/supabase-js` there (type imports allowed). |
| Input validation | Zod schemas shared by browser and server; API JSON bodies size-capped (64 KB; 3 MB for leads import); CSV import capped (2 MB / 1,000 rows). |
| SQL injection | No string-built SQL: supabase-js query builder + parameterised SQL functions. Search terms are sanitised before PostgREST `or()` filters. |
| XSS | React escaping; JSON-LD serialised with `<` escaped; Portable Text links restricted to http(s)/mailto/relative; all user values HTML-escaped in emails. |
| CSRF / CORS | Server actions (built-in origin check); cookies are `SameSite=Lax`. The API uses bearer tokens, not cookies, and allows browser origins only from `WEB_ORIGIN`. `/internal/*` requires `INTERNAL_API_KEY` (constant-time compare). |
| Spam / abuse | Turnstile (modes `enforce` / `monitor` / `misconfigured` / `off`, hostname and action checks, fails closed when Cloudflare is unreachable; see DEPLOYMENT_GUIDE.md), honeypot, minimum completion time (a client-reported hint only), Postgres rate limits per hashed IP (contact 6/h, quote 5/h, newsletter 5/h, careers 4/h, login 10/15 min, password reset 5/h). Public-form limits answer 429 with `Retry-After`. |
| Sign-in abuse | Two fixed windows per form: per client IP (login 10/15 min, reset 5/h) and per account, keyed by the normalised email (login 20/15 min, reset 3/h; over the reset limit the answer is identical but no email is sent). Windows expire on their own: an attacker can delay a victim's sign-in for the rest of a window, never lock the account. Messages never reveal whether an account exists. Supabase Auth applies its own limits too. If the limiter is unreachable or `INTERNAL_API_KEY` is wrong, requests are allowed and logged (fail open) so a limiter outage cannot lock the team out. |
| Client IP | Express uses `trust proxy = TRUST_PROXY_HOPS` (default 1, the Enhance proxy). In production the combined server resolves the same address for Next.js and passes it in `x-webai-client-ip`, overwriting any client-sent copy. Outside it, the web app uses the right-most `X-Forwarded-For` entries, never the client-controlled left-most one. |
| Privacy | IPs (and emails, for account rate limits) stored only as salted SHA-256 hashes; analytics only after consent; Sentry is optional and collects no cookies, bodies, query strings, auth/IP headers or user details. Turnstile tokens and secrets are never logged. CRM sign-in diagnostics (project host, key fingerprint, successful sign-ins) are off unless `CRM_AUTH_DIAGNOSTICS=1`. |
| File uploads | None from the public: job applications submit a CV link. |
| Open redirects | Post-login redirects only to `/dashboard…`; auth callbacks only to relative paths. |
| Audit logging | Triggers record changes to leads, clients, payments, proposals, profile roles and invitations in `audit_logs` (admin-read-only, append-only even for the service role). |
| CSV/formula injection | Exported cells beginning with `= + - @` are prefixed with `'`. |

## Security headers (`frontend/src/lib/security/headers.ts`)

`Content-Security-Policy`, `Strict-Transport-Security` (2 years, preload), `X-Content-Type-Options: nosniff`,
`X-Frame-Options: DENY` (SAMEORIGIN for `/studio`), `Referrer-Policy: strict-origin-when-cross-origin`,
`Permissions-Policy` (camera, microphone, geolocation, payment, USB disabled), `Cross-Origin-Opener-Policy`.
`/dashboard` also sends `X-Robots-Tag: noindex, nofollow`. `connect-src` allows the API origin (`NEXT_PUBLIC_API_URL`).
The API sets its own headers with Helmet (`default-src 'none'`, `frame-ancestors 'none'`, same-site CORP) and hides
`X-Powered-By`.

**CSP trade-off:** the policy restricts script, frame and connection origins but allows `'unsafe-inline'` scripts,
because nonce-based CSP would force every marketing page to render dynamically. If you need a strict CSP, move to
nonces (see the Next.js CSP guide in `node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md`) and
accept dynamic rendering. `'unsafe-eval'` is only added in development and for the Sanity Studio route.

## Dependency advisories (as of 2026-11-28)

`npm audit --omit=dev` reports advisories in transitive dependencies of the **Sanity CLI/Studio tooling**
(`js-yaml`, `smol-toml`, `minimatch` — denial-of-service via crafted YAML/TOML/glob input). These parse developer-supplied
files, not visitor input, and are not on the request path of the public site. Track upstream Sanity releases and run
`npm audit` in CI. Do not apply `npm audit fix --force`, which would install breaking major versions.

## Operational guidance

- Rotate `SUPABASE_SECRET_KEY`, `RESEND_API_KEY`, `INTERNAL_API_KEY` and `SANITY_REVALIDATE_SECRET` if a team member leaves.
- Keep Supabase "Allow new users to sign up" **off**.
- Review Dashboard → Settings → Audit log periodically.
- Enable Supabase Point-in-Time Recovery or scheduled backups on the production project.
- Run `npm run check` and `npm audit` in CI (see `.github/workflows/ci.yml`).
