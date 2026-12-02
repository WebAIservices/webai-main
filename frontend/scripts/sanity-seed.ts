/**
 * Converts the local content in src/content into Sanity documents and writes
 * sanity/seed/seed.ndjson. Import it with:
 *
 *   npx tsx scripts/sanity-seed.ts
 *   npx sanity dataset import sanity/seed/seed.ndjson production --replace
 *
 * `_id`s are deterministic, so re-running the import updates the same documents.
 * (tsx is downloaded on demand by npx.)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { services } from "../src/content/services";
import { technologies } from "../src/content/technologies";
import { industries } from "../src/content/industries";
import { projects } from "../src/content/projects";
import { authors, posts } from "../src/content/blog";
import { engagementModels, faqs } from "../src/content/company";
import { blogCategories } from "@agency/shared/content/taxonomy";
import { siteConfig } from "@agency/shared/config/site";
import { markdownToPortableText } from "../src/lib/content/markdown";

type Doc = Record<string, unknown> & { _id: string; _type: string };

const slug = (current: string) => ({ _type: "slug", current });
const ref = (type: string, s: string) => ({ _type: "reference", _ref: `${type}.${s}`, _key: `${type}-${s}` });
const refs = (type: string, slugs: readonly string[] | undefined) => (slugs ?? []).map((s) => ref(type, s));
const keyed = <T extends object>(items: readonly T[] | undefined, type?: string) =>
  (items ?? []).map((item, i) => ({ ...(type ? { _type: type } : {}), _key: `k${i}`, ...item }));
const single = (type: string, s: string) => ({ _type: "reference", _ref: `${type}.${s}` });

const docs: Doc[] = [];

docs.push({ _id: "siteSettings", _type: "siteSettings", title: "Site settings", tagline: siteConfig.tagline, description: siteConfig.description });

services.forEach((s, order) =>
  docs.push({
    _id: `service.${s.slug}`,
    _type: "service",
    title: s.title,
    slug: slug(s.slug),
    group: s.group,
    summary: s.summary,
    capabilities: s.capabilities,
    hero: s.hero,
    introduction: s.introduction,
    benefits: keyed(s.benefits, "point"),
    features: keyed(s.features, "point"),
    process: keyed(s.process, "point"),
    deliverables: s.deliverables,
    faqs: keyed(s.faqs, "faqItem"),
    technologies: refs("technology", s.technologies),
    industries: refs("industry", s.industries),
    related: refs("service", s.related),
    order,
    seo: s.seo,
  }),
);

technologies.forEach((t, order) =>
  docs.push({
    _id: `technology.${t.slug}`,
    _type: "technology",
    name: t.name,
    slug: slug(t.slug),
    category: t.category,
    summary: t.summary,
    website: t.website,
    hero: t.hero,
    overview: t.overview,
    whyBusinesses: keyed(t.whyBusinesses, "point"),
    capabilities: t.capabilities,
    useCases: keyed(t.useCases, "point"),
    advantages: keyed(t.advantages, "point"),
    considerations: t.considerations,
    related: refs("technology", t.related),
    services: refs("service", t.services),
    order,
    seo: t.seo,
  }),
);

industries.forEach((i, order) =>
  docs.push({
    _id: `industry.${i.slug}`,
    _type: "industry",
    name: i.name,
    slug: slug(i.slug),
    summary: i.summary,
    hero: i.hero,
    introduction: i.introduction,
    challenges: keyed(i.challenges, "point"),
    solutions: keyed(i.solutions, "point"),
    features: i.features,
    useCases: keyed(i.useCases, "point"),
    technologies: refs("technology", i.technologies),
    services: refs("service", i.services),
    order,
    seo: i.seo,
  }),
);

// Website reviews are served from local content alongside Sanity projects.
projects.filter((p) => p.kind !== "website-review").forEach((p, order) =>
  docs.push({
    _id: `project.${p.slug}`,
    _type: "project",
    title: p.title,
    slug: slug(p.slug),
    tagline: p.tagline,
    kind: p.kind,
    status: p.status,
    categories: p.categories,
    industries: refs("industry", p.industries),
    services: refs("service", p.services),
    technologies: refs("technology", p.technologies),
    summary: p.summary,
    overview: p.overview,
    problem: p.problem,
    solution: p.solution,
    features: p.features,
    stack: keyed(p.stack, "stackGroup"),
    architecture: p.architecture ? { description: p.architecture.description, flow: keyed(p.architecture.flow) } : undefined,
    challenges: keyed(p.challenges, "point"),
    outcomes: p.outcomes,
    links: p.links,
    // Screenshots live in /public locally; upload them in the Studio (assets cannot be imported via NDJSON paths).
    year: p.year,
    featured: p.featured,
    caseStudy: p.caseStudy,
    accent: p.accent,
    order,
    seo: p.seo,
  }),
);

blogCategories.forEach((c) =>
  docs.push({ _id: `blogCategory.${c.slug}`, _type: "blogCategory", title: c.title, slug: slug(c.slug), description: c.description }),
);

authors.forEach((a) =>
  docs.push({ _id: `author.${a.slug}`, _type: "author", name: a.name, slug: slug(a.slug), role: a.role, bio: a.bio }),
);

posts.forEach((p) =>
  docs.push({
    _id: `blogPost.${p.slug}`,
    _type: "blogPost",
    title: p.title,
    slug: slug(p.slug),
    excerpt: p.excerpt,
    category: single("blogCategory", p.category),
    tags: p.tags,
    author: single("author", p.author),
    publishedAt: p.publishedAt,
    updatedAt: p.updatedAt,
    body: markdownToPortableText(p.body),
    seo: p.seo,
  }),
);

siteConfig.team.forEach((m, order) =>
  docs.push({
    _id: `teamMember.${m.slug}`,
    _type: "teamMember",
    name: m.name,
    slug: slug(m.slug),
    role: m.role,
    focus: m.focus,
    bio: m.bio,
    responsibilities: m.responsibilities,
    github: "github" in m ? m.github : undefined,
    order,
  }),
);

engagementModels.forEach((e, order) =>
  docs.push({ _id: `engagementModel.${e.slug}`, _type: "engagementModel", ...e, slug: slug(e.slug), order }),
);

faqs.forEach((f, order) =>
  docs.push({ _id: `faq.${f.scope}.${order}`, _type: "faq", scope: f.scope, question: f.question, answer: f.answer, order }),
);

const out = join(process.cwd(), "sanity", "seed", "seed.ndjson");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, docs.map((d) => JSON.stringify(d)).join("\n") + "\n", "utf8");
console.log(`Wrote ${docs.length} documents to ${out}`);
