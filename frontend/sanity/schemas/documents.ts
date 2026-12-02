import { defineArrayMember, defineField, defineType } from "sanity";
import {
  projectCategories,
  serviceGroups,
  technologyCategories,
} from "@agency/shared/content/taxonomy";

const slugField = (source = "title") =>
  defineField({
    name: "slug",
    type: "slug",
    description: "The web address of the page. Click Generate; change it only before first publishing.",
    options: { source, maxLength: 96 },
    validation: (r) => r.required(),
  });

const summaryOf = (max: number) =>
  defineField({
    name: "summary",
    type: "text",
    rows: 2,
    description: `One sentence used on cards and menus (max ${max} characters).`,
    validation: (r) => r.required().max(max),
  });
const summaryField = summaryOf(140);

const seoField = defineField({ name: "seo", type: "seo", validation: (r) => r.required() });

const refs = (name: string, to: string, title?: string, description?: string) =>
  defineField({
    name,
    title,
    description,
    type: "array",
    of: [defineArrayMember({ type: "reference", to: [{ type: to }] })],
  });

const points = (name: string, title: string, description: string) =>
  defineField({ name, title, description, type: "array", of: [defineArrayMember({ type: "point" })] });

const strings = (name: string, title: string, description?: string) =>
  defineField({ name, title, description, type: "array", of: [defineArrayMember({ type: "string" })] });

const paragraphs = (name: string, title: string, description: string) =>
  defineField({ name, title, description, type: "array", of: [defineArrayMember({ type: "text", rows: 4 })] });

const orderField = defineField({
  name: "order",
  type: "number",
  description: "Lower numbers appear first in lists.",
  initialValue: 100,
});

const draftNote = "Changes stay as a draft until you press Publish.";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  description: "Company-wide details. Leave contact fields empty to hide them on the website.",
  fields: [
    defineField({ name: "title", type: "string", initialValue: "Site settings", readOnly: true, hidden: true }),
    defineField({ name: "tagline", type: "string" }),
    defineField({ name: "description", type: "text", rows: 3 }),
    defineField({ name: "contactEmail", type: "string", validation: (r) => r.email() }),
    defineField({ name: "contactPhone", type: "string", description: "Include the international code, e.g. +44 …" }),
    defineField({ name: "schedulingUrl", type: "url", description: "Calendly or Cal.com booking page." }),
    defineField({
      name: "socialLinks",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "platform", type: "string", options: { list: ["linkedin", "github", "x", "instagram", "youtube", "dribbble"] } }),
            defineField({ name: "url", type: "url" }),
          ],
          preview: { select: { title: "platform", subtitle: "url" } },
        }),
      ],
    }),
    defineField({ name: "announcement", type: "string", description: "Optional short message shown site-wide." }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});

export const service = defineType({
  name: "service",
  title: "Service",
  type: "document",
  description: `A service page at /services/your-slug. ${draftNote}`,
  groups: [
    { name: "main", title: "Main", default: true },
    { name: "details", title: "Details" },
    { name: "links", title: "Links" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "title", type: "string", group: "main", validation: (r) => r.required() }),
    { ...slugField(), group: "main" },
    defineField({
      name: "group",
      type: "string",
      group: "main",
      description: "Which column of the Services menu it appears in.",
      options: { list: serviceGroups.map((g) => ({ title: g.title, value: g.id })), layout: "radio" },
      validation: (r) => r.required(),
    }),
    { ...summaryField, group: "main" },
    { ...strings("capabilities", "Capabilities", "3–5 short labels (2–4 words) shown on cards."), group: "main" },
    defineField({ name: "hero", type: "heroBlock", group: "main", validation: (r) => r.required() }),
    { ...paragraphs("introduction", "Introduction", "2–3 paragraphs: what it is, who it's for, how we approach it."), group: "details" },
    { ...points("benefits", "Business benefits", "Four benefits."), group: "details" },
    { ...points("features", "Features & capabilities", "Six concrete things we deliver."), group: "details" },
    { ...points("process", "Process", "4–5 delivery steps specific to this service."), group: "details" },
    { ...strings("deliverables", "Deliverables", "What the client receives at the end."), group: "details" },
    defineField({ name: "faqs", type: "array", group: "details", of: [defineArrayMember({ type: "faqItem" })] }),
    { ...refs("technologies", "technology", "Technologies"), group: "links" },
    { ...refs("industries", "industry", "Industries"), group: "links" },
    { ...refs("related", "service", "Related services"), group: "links" },
    { ...orderField, group: "main" },
    { ...seoField, group: "seo" },
  ],
  orderings: [{ title: "Menu order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "group" } },
});

export const technology = defineType({
  name: "technology",
  title: "Technology",
  type: "document",
  description: `A technology page at /technologies/your-slug. Only publish technologies we can genuinely deliver. ${draftNote}`,
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    slugField("name"),
    defineField({
      name: "category",
      type: "string",
      options: { list: technologyCategories.map((c) => ({ title: c.title, value: c.id })) },
      validation: (r) => r.required(),
    }),
    summaryField,
    defineField({ name: "website", type: "url", description: "Official website." }),
    defineField({ name: "hero", type: "heroBlock", validation: (r) => r.required() }),
    paragraphs("overview", "Overview", "Two plain-language paragraphs."),
    points("whyBusinesses", "Why businesses use it", "3–4 reasons."),
    strings("capabilities", "Our capabilities", "5–6 things we build with it."),
    points("useCases", "Use cases", "3–4 realistic examples."),
    points("advantages", "Advantages", "3–4 advantages."),
    strings("considerations", "When something else may fit better", "2–3 honest caveats."),
    refs("related", "technology", "Related technologies"),
    refs("services", "service", "Related services"),
    orderField,
    seoField,
  ],
  orderings: [{ title: "Name", name: "name", by: [{ field: "name", direction: "asc" }] }],
  preview: { select: { title: "name", subtitle: "category" } },
});

export const industry = defineType({
  name: "industry",
  title: "Industry",
  type: "document",
  description: `An industry page at /industries/your-slug. ${draftNote}`,
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    slugField("name"),
    defineField({ name: "icon", type: "string", description: "Icon name (ask a developer if unsure)." }),
    summaryField,
    defineField({ name: "hero", type: "heroBlock", validation: (r) => r.required() }),
    paragraphs("introduction", "Introduction", "Two paragraphs about how this industry works."),
    points("challenges", "Common challenges", "Four challenges."),
    points("solutions", "Our solutions", "Four solutions."),
    strings("features", "Relevant features", "6–8 product features."),
    points("useCases", "Example use cases", "Describe as examples — never as past clients unless true."),
    refs("technologies", "technology", "Recommended technologies"),
    refs("services", "service", "Related services"),
    orderField,
    seoField,
  ],
  orderings: [{ title: "Name", name: "name", by: [{ field: "name", direction: "asc" }] }],
  preview: { select: { title: "name", subtitle: "summary" } },
});

export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  description: `A portfolio project at /portfolio/your-slug. Be accurate: label founder projects and concepts honestly. ${draftNote}`,
  groups: [
    { name: "main", title: "Main", default: true },
    { name: "story", title: "Story" },
    { name: "media", title: "Media & links" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "title", type: "string", group: "main", validation: (r) => r.required() }),
    { ...slugField(), group: "main" },
    defineField({ name: "tagline", type: "string", group: "main", validation: (r) => r.required() }),
    defineField({
      name: "kind",
      type: "string",
      group: "main",
      description: "Founder project = built by our team on our own; Client project = paid client work; Concept = demo/showcase.",
      options: {
        list: [
          { title: "Founder project", value: "founder-project" },
          { title: "Client project", value: "client-project" },
          { title: "Concept / demo", value: "concept" },
        ],
        layout: "radio",
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "status",
      type: "string",
      group: "main",
      options: { list: ["live", "in-development", "planned"], layout: "radio" },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "categories",
      type: "array",
      group: "main",
      of: [defineArrayMember({ type: "string" })],
      options: { list: projectCategories.map((c) => ({ title: c.title, value: c.slug })) },
    }),
    { ...refs("industries", "industry", "Industries"), group: "main" },
    { ...refs("services", "service", "Services"), group: "main" },
    { ...refs("technologies", "technology", "Technologies"), group: "main" },
    { ...summaryOf(220), group: "main" },
    defineField({ name: "overview", type: "text", rows: 4, group: "story" }),
    defineField({ name: "problem", type: "text", rows: 4, group: "story" }),
    defineField({ name: "solution", type: "text", rows: 4, group: "story" }),
    { ...strings("features", "Features"), group: "story" },
    defineField({ name: "stack", type: "array", group: "story", of: [defineArrayMember({ type: "stackGroup" })] }),
    defineField({
      name: "architecture",
      type: "object",
      group: "story",
      fields: [
        defineField({ name: "description", type: "text", rows: 3 }),
        defineField({
          name: "flow",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              fields: [
                defineField({ name: "from", type: "string" }),
                defineField({ name: "to", type: "string" }),
                defineField({ name: "label", type: "string" }),
              ],
              preview: { select: { title: "from", subtitle: "to" } },
            }),
          ],
        }),
      ],
    }),
    { ...points("challenges", "Development challenges", "What was hard and how it was solved."), group: "story" },
    { ...strings("outcomes", "Verified outcomes", "Only outcomes you can verify. Leave empty otherwise."), group: "story" },
    defineField({
      name: "links",
      type: "object",
      group: "media",
      fields: [
        defineField({ name: "github", type: "url" }),
        defineField({ name: "live", type: "url", description: "Only a real, working URL." }),
      ],
    }),
    defineField({ name: "images", type: "array", group: "media", of: [defineArrayMember({ type: "projectImage" })] }),
    defineField({ name: "year", type: "string", group: "main" }),
    defineField({ name: "featured", type: "boolean", group: "main", initialValue: false, description: "Show on the homepage." }),
    defineField({ name: "caseStudy", type: "boolean", group: "main", initialValue: false, description: "Has a full case-study write-up." }),
    defineField({
      name: "accent",
      type: "string",
      group: "media",
      options: { list: ["blue", "violet", "teal", "amber"] },
      initialValue: "blue",
    }),
    { ...orderField, group: "main" },
    { ...seoField, group: "seo" },
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "kind", media: "images.0" } },
});

export const caseStudy = defineType({
  name: "caseStudy",
  title: "Case study",
  type: "document",
  description: `Long-form write-up attached to a project. ${draftNote}`,
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField(),
    defineField({ name: "project", type: "reference", to: [{ type: "project" }], validation: (r) => r.required() }),
    defineField({ name: "body", type: "portableText" }),
    defineField({ name: "publishedAt", type: "datetime" }),
    seoField,
  ],
  preview: { select: { title: "title", subtitle: "project.title" } },
});

export const author = defineType({
  name: "author",
  title: "Author",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    slugField("name"),
    defineField({ name: "role", type: "string" }),
    defineField({ name: "bio", type: "text", rows: 3 }),
    defineField({ name: "image", type: "image", options: { hotspot: true } }),
  ],
  preview: { select: { title: "name", subtitle: "role", media: "image" } },
});

export const blogCategory = defineType({
  name: "blogCategory",
  title: "Blog category",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField(),
    defineField({ name: "description", type: "text", rows: 2 }),
  ],
  initialValue: {},
  preview: { select: { title: "title", subtitle: "description" } },
});

export const blogPost = defineType({
  name: "blogPost",
  title: "Blog post",
  type: "document",
  description: `An article at /blog/your-slug. Posts without a publish date are not listed. ${draftNote}`,
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField(),
    defineField({ name: "excerpt", type: "text", rows: 3, validation: (r) => r.required().max(240) }),
    defineField({ name: "category", type: "reference", to: [{ type: "blogCategory" }], validation: (r) => r.required() }),
    defineField({ name: "tags", type: "array", of: [defineArrayMember({ type: "string" })], options: { layout: "tags" } }),
    defineField({ name: "author", type: "reference", to: [{ type: "author" }], validation: (r) => r.required() }),
    defineField({ name: "publishedAt", type: "datetime", validation: (r) => r.required() }),
    defineField({ name: "updatedAt", type: "datetime" }),
    defineField({
      name: "coverImage",
      type: "image",
      options: { hotspot: true },
      fields: [defineField({ name: "alt", type: "string", title: "Alt text" })],
    }),
    defineField({ name: "body", type: "portableText", validation: (r) => r.required() }),
    seoField,
  ],
  orderings: [{ title: "Newest", name: "publishedDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "publishedAt", media: "coverImage" } },
});

export const testimonial = defineType({
  name: "testimonial",
  title: "Testimonial",
  type: "document",
  description: "Only real quotes with the client's written permission. Nothing appears on the site until 'Approved' is on.",
  fields: [
    defineField({ name: "quote", type: "text", rows: 4, validation: (r) => r.required() }),
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "role", type: "string" }),
    defineField({ name: "company", type: "string" }),
    defineField({ name: "project", type: "reference", to: [{ type: "project" }] }),
    defineField({ name: "approved", type: "boolean", initialValue: false, description: "Client approved publication." }),
  ],
  preview: { select: { title: "name", subtitle: "company" } },
});

export const teamMember = defineType({
  name: "teamMember",
  title: "Team member",
  type: "document",
  description: "Do not add qualifications or past experience that cannot be verified.",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    slugField("name"),
    defineField({ name: "role", type: "string", validation: (r) => r.required() }),
    defineField({ name: "focus", type: "string" }),
    defineField({ name: "bio", type: "text", rows: 4 }),
    strings("responsibilities", "Responsibilities"),
    defineField({ name: "image", type: "image", options: { hotspot: true } }),
    defineField({ name: "linkedin", type: "url" }),
    defineField({ name: "github", type: "url" }),
    orderField,
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "name", subtitle: "role", media: "image" } },
});

export const jobOpening = defineType({
  name: "jobOpening",
  title: "Job opening",
  type: "document",
  description: "Appears on /careers once published with a 'Posted at' date, until 'Valid through' passes.",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField(),
    defineField({ name: "department", type: "string" }),
    defineField({ name: "location", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "employmentType",
      type: "string",
      options: { list: ["FULL_TIME", "PART_TIME", "CONTRACTOR", "INTERN"] },
      validation: (r) => r.required(),
    }),
    defineField({ name: "remote", type: "boolean", initialValue: true }),
    defineField({ name: "summary", type: "text", rows: 3 }),
    strings("responsibilities", "Responsibilities"),
    strings("requirements", "Requirements"),
    strings("niceToHave", "Nice to have"),
    defineField({ name: "postedAt", type: "datetime", validation: (r) => r.required() }),
    defineField({ name: "validThrough", type: "datetime" }),
    defineField({
      name: "salary",
      type: "object",
      description: "Optional. Shown in Google job listings when set.",
      fields: [
        defineField({ name: "currency", type: "string" }),
        defineField({ name: "min", type: "number" }),
        defineField({ name: "max", type: "number" }),
        defineField({ name: "unit", type: "string", options: { list: ["YEAR", "MONTH", "HOUR"] } }),
      ],
    }),
  ],
  preview: { select: { title: "title", subtitle: "location" } },
});

export const faq = defineType({
  name: "faq",
  title: "FAQ",
  type: "document",
  fields: [
    defineField({
      name: "scope",
      type: "string",
      description: "Where it appears, e.g. home, contact, quote.",
      initialValue: "home",
      validation: (r) => r.required(),
    }),
    defineField({ name: "question", type: "string", validation: (r) => r.required() }),
    defineField({ name: "answer", type: "text", rows: 5, validation: (r) => r.required() }),
    orderField,
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "question", subtitle: "scope" } },
});

export const engagementModel = defineType({
  name: "engagementModel",
  title: "Engagement model",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField(),
    defineField({ name: "summary", type: "text", rows: 2 }),
    defineField({ name: "description", type: "text", rows: 4 }),
    strings("bestFor", "Best for"),
    strings("notIdealFor", "Not ideal for"),
    defineField({ name: "howBillingWorks", type: "text", rows: 3 }),
    strings("typicalProjects", "Typical projects"),
    orderField,
  ],
  orderings: [{ title: "Order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  preview: { select: { title: "title", subtitle: "summary" } },
});

export const documentTypes = [
  siteSettings,
  service,
  technology,
  industry,
  project,
  caseStudy,
  blogPost,
  author,
  blogCategory,
  testimonial,
  teamMember,
  jobOpening,
  faq,
  engagementModel,
];
