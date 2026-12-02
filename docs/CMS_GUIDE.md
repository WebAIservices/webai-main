# Content Management Guide

Written for the person managing website content (Shubham). You do not need to touch code to
change text, add projects, publish articles or post jobs.

## 1. How content works

- The website reads its content from **Sanity**, a hosted content system.
- You edit content in the **Studio**, which lives on the website itself at `/studio`
  (for example `https://yourdomain.com/studio`).
- Until Sanity is connected, the website shows built-in starter content. After the one-time
  setup and seeding below, everything is edited in the Studio.

## 2. One-time setup (with Anant)

1. Create a free account at [sanity.io](https://www.sanity.io) and a new project
   (`npx sanity@latest init` or the web dashboard). Note the **Project ID**; use the dataset `production`.
2. Add to the hosting environment (Vercel → Project → Settings → Environment Variables) and to `.env.local`:
   ```
   NEXT_PUBLIC_SANITY_PROJECT_ID=your-project-id
   NEXT_PUBLIC_SANITY_DATASET=production
   SANITY_API_READ_TOKEN=...        # Viewer token, for draft previews
   SANITY_REVALIDATE_SECRET=...     # any long random string
   ```
3. In [sanity.io/manage](https://www.sanity.io/manage) → your project → **API → CORS origins**, add
   `http://localhost:3000` and your live domain, each with **Allow credentials** ticked.
4. **Seed the starter content** so you begin from what is already on the site:
   ```bash
   npx tsx scripts/sanity-seed.ts
   npx sanity dataset import sanity/seed/seed.ndjson production --replace
   ```
   Project screenshots are not imported automatically — upload them in each Project's
   "Media & links" tab.
5. Set up the **revalidation webhook** (makes published changes appear on the live site within seconds):
   sanity.io/manage → API → Webhooks → Create:
   - URL: `https://yourdomain.com/api/revalidate`
   - Dataset: `production`; Trigger on: Create, Update, Delete
   - Filter: leave empty
   - Projection: `{_type, "slug": slug.current}`
   - HTTP method: POST; Secret: the same value as `SANITY_REVALIDATE_SECRET`

## 3. Draft vs. published

Every change is saved automatically as a **draft**. Visitors only see a change after you press
**Publish**. You can discard a draft or restore an earlier version from the document's history.

## 4. Content types

| Type | Where it appears | Notes |
| --- | --- | --- |
| Site settings | Footer, contact page | Leave email/phone empty to hide them. Never add details we don't have. |
| Services | `/services/<slug>` and the Services menu | "Group" decides which menu column. |
| Technologies | `/technologies/<slug>` | Only publish technologies we can genuinely deliver. |
| Industries | `/industries/<slug>` | Use cases are examples, not claims about past clients. |
| Projects | `/portfolio/<slug>` | Set **Kind** honestly: Founder project, Client project, or Concept. Only real live links and real screenshots. |
| Case studies | Linked from a project | Optional long-form write-up. |
| Blog posts | `/blog/<slug>` | Needs category, author and publish date. Posts dated in the future stay hidden until that date. |
| Authors / Categories | Blog | |
| Team members | `/team` | No unverifiable qualifications or past experience. |
| Engagement models | `/engagement-models` | |
| FAQs | Home, contact, quote pages | "Scope" decides the page (`home`, `contact`, `quote`). |
| Job openings | `/careers` | Shows once published with a "Posted at" date; hides after "Valid through". With no openings, the page shows a friendly empty state. |
| Testimonials | Home page | Only real quotes with written client permission. Nothing appears until **Approved** is switched on. |

### Adding a new page
Create a new Service, Technology or Industry document, fill the required fields, click
**Generate** next to Slug, and Publish. The page, menu entry and sitemap entry appear automatically.

## 5. Images and alt text

- Upload real images only. For projects, only actual screenshots of the product.
- Always fill **Alt text**: describe what the image shows ("Dashboard listing upcoming interviews"),
  not "image" or "screenshot".
- Use the hotspot tool to mark the important area so cropping keeps it in view.

## 6. SEO fields

Every page has an **SEO** section:
- **Search title** — up to 60 characters, unique, describes the page ("React Development Services").
- **Search description** — 140–160 characters, unique, written for a human reading Google results.

## 7. Roles and permissions

Manage members at [sanity.io/manage](https://www.sanity.io/manage) → project → **Members**.
- **Administrator** — Anant (project settings, tokens, webhooks, members).
- **Editor** — recommended for content managers (Shubham): create, edit and publish all content.
- **Viewer** — read-only, e.g. for reviewing drafts.

If the team wants a review step before publishing, paid Sanity plans offer custom roles
(e.g. "Contributor" that can edit but not publish). Access to `/studio` always requires a Sanity login.

## 8. Previewing drafts

With `SANITY_API_READ_TOKEN` set, visiting `/api/draft-mode/enable` (through the Studio's
Presentation/preview links) shows unpublished drafts; `/api/draft-mode/disable` returns to the
published site.
