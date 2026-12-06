# Project status (2026-12-06)

## Verified in this revision
| Area | Verification |
| --- | --- |
| Quality gates | `npm run typecheck` and `npm run lint` clean; unit tests frontend 28/28, backend 62/62; DB (PGlite, real Postgres) 18/18; Playwright e2e 30/30 against the dev servers; production build with `WEB_BUILD_SERIAL=1` (no warnings); `npm run test:hosting` (real single-process entry point) passing |
| Single-process production | `node --enable-source-maps frontend/production-server.mjs` starts on one port, `/health` answers `up`; startup about 7.4 s on the development machine (Sentry SDK only loaded when a DSN is set) |
| Security | Turnstile modes with hostname/action checks and fail-closed verification; spoof-proof client IP for sign-in limits; per-IP and per-account sign-in and reset limits without enumeration; CRM auth diagnostics off by default; optional, scrubbed Sentry; startup environment report |
| SEO | One canonical and a matching `og:url` per page; Case Studies hidden (noindex, out of nav and sitemap); `/v1/` and `/internal/` disallowed in robots.txt; old `/portfolio/<slug>` URLs 308 to the live project |
| Accessibility | Slideshow keeps 2.4 s autoplay with play/pause, arrow keys, pause while keyboard focus is inside, off by default for reduced motion, no announcements during autoplay |
| Progressive enhancement | Animated sections readable without JavaScript (e2e test); no console errors, warnings or hydration mismatches on 9 checked pages at 1440 px and 390 px |
| Dependencies | `gsap`, `@gsap/react`, `clsx` (direct), `tailwind-merge`, `next-themes` removed; `npm audit --omit=dev`: 0 critical, same 9 high / 12 moderate (Sanity tooling) as before |

## Needs credentials or manual steps (code written, not live-tested)
Cloudflare Turnstile keys and rollout, Sentry DSN, Resend delivery, Supabase auth email templates, Sanity webhook. See
[DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md).

## Decisions for the owner
- **Portfolio ownership.** Zafiro Indio, Anayat, Harmohinder Singh & Company, Traincape LMS and Arjan Logistics are
  recorded as `kind: "website-review"` (reviews of live websites), not as client work. Headings now say "Live websites
  from our portfolio" and badges say "Website review". If any of them is your own client work, change its `kind` to
  `client-project` in `frontend/src/content/projects.ts`, and only then use wording such as "built and shipped".
- Case studies stay hidden until at least one project has a full write-up (`caseStudy: true`).

## Open items
- Legal pages are templates: legal review required.
- CodeInterview's own landing page shows unverified usage figures (10K+ users etc.); our screenshot is cropped above them.
- Static CSP allows inline scripts (trade-off for static pages; see SECURITY.md).
- Sanity CLI/Studio transitive advisories (developer tooling, not on the request path).
- In `next dev` only, clicking a link while the first page is still streaming can leave that page's `<title>` and
  canonical in `<head>`; not reproduced in production builds (0 of 8 attempts).
