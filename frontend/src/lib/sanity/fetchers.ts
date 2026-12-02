import "server-only";
import type { PortableTextBlock } from "next-sanity";
import { sanityFetch } from "./client";
import * as q from "./queries";
import type {
  Author,
  BlogPost,
  EngagementModel,
  Faq,
  Industry,
  JobOpening,
  Project,
  Service,
  Technology,
  Testimonial,
} from "@/types/content";
import type { TeamMemberConfig } from "@agency/shared/config/site";

/** Blog post as returned by Sanity: Portable Text body instead of markdown. */
export type SanityBlogPost = Omit<BlogPost, "body"> & {
  coverImage?: string | null;
  portableBody: PortableTextBlock[];
};
export type SanityBlogPostSummary = Omit<BlogPost, "body"> & { coverImage?: string | null };
export type ScopedFaq = Faq & { scope: string };
export type SiteSettings = {
  tagline?: string;
  description?: string;
  contactEmail?: string;
  contactPhone?: string;
  schedulingUrl?: string;
  socialLinks?: { platform: string; url: string }[];
  announcement?: string;
};

// All functions return null when Sanity is not configured (caller falls back to local content).

export const fetchSanityServices = () => sanityFetch<Service[]>({ query: q.servicesQuery, tags: ["service"] });

export const fetchSanityService = (slug: string) =>
  sanityFetch<Service | null>({ query: q.serviceBySlugQuery, params: { slug }, tags: ["service", `service:${slug}`] });

export const fetchSanityTechnologies = () =>
  sanityFetch<Technology[]>({ query: q.technologiesQuery, tags: ["technology"] });

export const fetchSanityIndustries = () => sanityFetch<Industry[]>({ query: q.industriesQuery, tags: ["industry"] });

export const fetchSanityProjects = () => sanityFetch<Project[]>({ query: q.projectsQuery, tags: ["project"] });

export const fetchSanityProject = (slug: string) =>
  sanityFetch<Project | null>({ query: q.projectBySlugQuery, params: { slug }, tags: ["project", `project:${slug}`] });

export const fetchSanityPosts = () =>
  sanityFetch<SanityBlogPostSummary[]>({ query: q.postsQuery, tags: ["blogPost"] });

export const fetchSanityPost = (slug: string) =>
  sanityFetch<SanityBlogPost | null>({ query: q.postBySlugQuery, params: { slug }, tags: ["blogPost", `blogPost:${slug}`] });

export const fetchSanityAuthors = () => sanityFetch<Author[]>({ query: q.authorsQuery, tags: ["author"] });

export const fetchSanityEngagementModels = () =>
  sanityFetch<EngagementModel[]>({ query: q.engagementModelsQuery, tags: ["engagementModel"] });

export const fetchSanityFaqs = (scope?: string) =>
  sanityFetch<ScopedFaq[]>({ query: q.faqsQuery, params: { scope: scope ?? null }, tags: ["faq"] });

export const fetchSanityTestimonials = () =>
  sanityFetch<Testimonial[]>({ query: q.testimonialsQuery, tags: ["testimonial"] });

export const fetchSanityJobOpenings = () =>
  sanityFetch<JobOpening[]>({ query: q.jobOpeningsQuery, tags: ["jobOpening"] });

export const fetchSanityTeam = () => sanityFetch<TeamMemberConfig[]>({ query: q.teamQuery, tags: ["teamMember"] });

export const fetchSanitySiteSettings = () =>
  sanityFetch<SiteSettings | null>({ query: q.siteSettingsQuery, tags: ["siteSettings"] });
