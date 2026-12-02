import type {
  BlogCategorySlug,
  IndustrySlug,
  ProjectCategorySlug,
  ServiceGroupId,
  ServiceSlug,
  TechnologyCategoryId,
  TechnologySlug,
} from "@agency/shared/content/taxonomy";

/** A titled point with a supporting sentence or two. */
export interface Point {
  title: string;
  description: string;
}

export interface Faq {
  question: string;
  answer: string;
}

export interface Seo {
  /** ≤ 60 characters, unique per page. The brand suffix is added automatically. */
  title: string;
  /** 140–160 characters, unique per page. */
  description: string;
}

export interface Service {
  slug: ServiceSlug;
  title: string;
  group: ServiceGroupId;
  /** One sentence for cards and menus, ≤ 140 characters. */
  summary: string;
  /** 3–5 short capability labels shown on cards (2–4 words each). */
  capabilities: string[];
  hero: {
    /** Page H1. Outcome-led, not keyword-stuffed. */
    headline: string;
    /** 1–2 sentences under the H1. */
    intro: string;
  };
  /** 2–3 paragraphs: what the service is, who it is for, how we approach it. */
  introduction: string[];
  /** 4 business benefits. */
  benefits: Point[];
  /** 6 concrete features / capabilities we deliver. */
  features: Point[];
  /** 4–5 service-specific delivery steps. */
  process: Point[];
  /** What the client receives at the end. 4–6 items. */
  deliverables: string[];
  technologies: TechnologySlug[];
  industries: IndustrySlug[];
  /** 4–5 honest FAQs specific to this service. */
  faqs: Faq[];
  related: ServiceSlug[];
  seo: Seo;
}

export interface Technology {
  slug: TechnologySlug;
  name: string;
  category: TechnologyCategoryId;
  /** One sentence for cards, ≤ 140 characters. */
  summary: string;
  /** Official website for reference. */
  website: string;
  hero: { headline: string; intro: string };
  /** 2 paragraphs: what it is and where it fits, in plain language. */
  overview: string[];
  /** 3–4 reasons businesses choose it. */
  whyBusinesses: Point[];
  /** 5–6 things we build or do with it. */
  capabilities: string[];
  /** 3–4 realistic use cases. */
  useCases: Point[];
  /** 3–4 concrete advantages. */
  advantages: Point[];
  /** 2–3 honest situations where something else may fit better. */
  considerations: string[];
  related: TechnologySlug[];
  services: ServiceSlug[];
  seo: Seo;
}

export interface Industry {
  slug: IndustrySlug;
  name: string;
  /** One sentence for cards, ≤ 140 characters. */
  summary: string;
  hero: { headline: string; intro: string };
  /** 2 paragraphs grounded in how the industry actually works. */
  introduction: string[];
  /** 4 common business challenges. */
  challenges: Point[];
  /** 4 digital solutions we build for them. */
  solutions: Point[];
  /** 6–8 relevant product features. */
  features: string[];
  /** 3 example use cases (described as examples, never as past clients). */
  useCases: Point[];
  technologies: TechnologySlug[];
  services: ServiceSlug[];
  seo: Seo;
}

export type ProjectKind = "founder-project" | "client-project" | "concept" | "website-review";
/** live = publicly reachable demo; completed = code complete, not publicly hosted. */
export type ProjectStatus = "live" | "completed" | "in-development" | "planned";

export interface ProjectImage {
  src: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
}

export interface ProjectStackGroup {
  label: string;
  items: string[];
}

export interface Project {
  slug: string;
  title: string;
  /** Short descriptor, e.g. "Real-time coding interview platform". */
  tagline: string;
  kind: ProjectKind;
  status: ProjectStatus;
  categories: ProjectCategorySlug[];
  industries: IndustrySlug[];
  services: ServiceSlug[];
  technologies: TechnologySlug[];
  summary: string;
  overview: string;
  problem: string;
  solution: string;
  features: string[];
  stack: ProjectStackGroup[];
  architecture?: {
    description: string;
    /** Ordered flow for the architecture diagram. */
    flow: { from: string; to: string; label: string }[];
  };
  challenges: Point[];
  /** Only verifiable outcomes. Empty when none are verified. */
  outcomes: string[];
  links: { github?: string; live?: string };
  images: ProjectImage[];
  year?: string;
  featured: boolean;
  /** Whether the detail page is a full case study. */
  caseStudy: boolean;
  /** Accent used for the typographic cover when no screenshot exists. */
  accent: "blue" | "violet" | "teal" | "amber";
  seo: Seo;
}

export interface Author {
  slug: string;
  name: string;
  role: string;
  bio: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: BlogCategorySlug;
  tags: string[];
  author: string;
  publishedAt: string;
  updatedAt?: string;
  /** Markdown subset (## / ### headings, lists, code fences, **bold**, *italic*, `code`, [links](url)). */
  body: string;
  coverAlt?: string;
  seo: Seo;
}

export interface EngagementModel {
  slug: string;
  title: string;
  summary: string;
  description: string;
  bestFor: string[];
  notIdealFor: string[];
  howBillingWorks: string;
  typicalProjects: string[];
}

export interface JobOpening {
  slug: string;
  title: string;
  department: string;
  location: string;
  employmentType: "FULL_TIME" | "PART_TIME" | "CONTRACTOR" | "INTERN";
  remote: boolean;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  niceToHave: string[];
  postedAt: string;
  validThrough?: string;
  salary?: { currency: string; min: number; max: number; unit: "YEAR" | "MONTH" | "HOUR" };
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  company: string;
  projectSlug?: string;
  approved: boolean;
}

export interface ProcessStep {
  number: string;
  title: string;
  summary: string;
  activities: string[];
  output: string;
}
