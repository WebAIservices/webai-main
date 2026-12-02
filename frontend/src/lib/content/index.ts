import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { posts as localPosts, authors as localAuthors } from "@/content/blog";
import {
  engagementModels as localEngagementModels,
  faqs as localFaqs,
  jobOpenings as localJobOpenings,
  testimonials as localTestimonials,
  type ScopedFaq,
} from "@/content/company";
import { industries as localIndustries } from "@/content/industries";
import { projects as localProjects } from "@/content/projects";
import { services as localServices } from "@/content/services";
import { technologies as localTechnologies } from "@/content/technologies";
import { siteConfig } from "@agency/shared/config/site";
import type { BlogCategorySlug, ProjectCategorySlug } from "@agency/shared/content/taxonomy";
import {
  fetchSanityAuthors,
  fetchSanityEngagementModels,
  fetchSanityFaqs,
  fetchSanityIndustries,
  fetchSanityJobOpenings,
  fetchSanityPost,
  fetchSanityPosts,
  fetchSanityProjects,
  fetchSanityServices,
  fetchSanityTechnologies,
  fetchSanityTestimonials,
} from "@/lib/sanity/fetchers";
import {
  markdownToPortableText,
  portableTextToPlain,
  readingTimeMinutes,
  tableOfContents,
  type PortableTextBlock,
  type TocEntry,
} from "@/lib/content/markdown";
import type { Author, BlogPost, EngagementModel, Industry, JobOpening, Project, Service, Technology, Testimonial } from "@/types/content";

/** Use CMS data when it exists; fall back to the typed local content otherwise. */
function preferCms<T>(cms: T[] | null | undefined, local: T[]): T[] {
  return cms && cms.length > 0 ? cms : local;
}

/* ------------------------------------------------------------------ */
/* Services, technologies, industries                                  */
/* ------------------------------------------------------------------ */

export async function getServices(): Promise<Service[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("service");
  return preferCms(await fetchSanityServices(), localServices);
}

export async function getService(slug: string): Promise<Service | undefined> {
  return (await getServices()).find((s) => s.slug === slug);
}

export async function getTechnologies(): Promise<Technology[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("technology");
  return preferCms(await fetchSanityTechnologies(), localTechnologies);
}

export async function getTechnology(slug: string): Promise<Technology | undefined> {
  return (await getTechnologies()).find((t) => t.slug === slug);
}

export async function getIndustries(): Promise<Industry[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("industry");
  return preferCms(await fetchSanityIndustries(), localIndustries);
}

export async function getIndustry(slug: string): Promise<Industry | undefined> {
  return (await getIndustries()).find((i) => i.slug === slug);
}

/* ------------------------------------------------------------------ */
/* Portfolio                                                           */
/* ------------------------------------------------------------------ */

const retiredProjectSlugs = new Set(["ai-compiler", "credit-approval-system", "restaurant-ordering-platform"]);

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("project");
  const cms = (await fetchSanityProjects())?.filter((project) => !retiredProjectSlugs.has(project.slug));
  if (!cms?.length) return localProjects;

  const cmsSlugs = new Set(cms.map((project) => project.slug));
  return [...cms, ...localProjects.filter((project) => project.kind === "website-review" && !cmsSlugs.has(project.slug))];
}

export async function getProject(slug: string): Promise<Project | undefined> {
  return (await getProjects()).find((p) => p.slug === slug);
}

export async function getFeaturedProjects(): Promise<Project[]> {
  return (await getProjects()).filter((p) => p.featured);
}

export async function getProjectsByCategory(category: ProjectCategorySlug): Promise<Project[]> {
  return (await getProjects()).filter((p) => p.categories.includes(category));
}

export async function getProjectsFor(filter: {
  service?: string;
  technology?: string;
  industry?: string;
  exclude?: string;
  limit?: number;
}): Promise<Project[]> {
  const all = await getProjects();
  const matches = all.filter(
    (p) =>
      p.kind !== "website-review" &&
      p.slug !== filter.exclude &&
      ((filter.service && p.services.includes(filter.service as Project["services"][number])) ||
        (filter.technology && p.technologies.includes(filter.technology as Project["technologies"][number])) ||
        (filter.industry && p.industries.includes(filter.industry as Project["industries"][number]))),
  );
  return matches.slice(0, filter.limit ?? 3);
}

/* ------------------------------------------------------------------ */
/* Blog                                                                */
/* ------------------------------------------------------------------ */

export interface PostSummary extends Omit<BlogPost, "body"> {
  readingMinutes: number;
  authorName: string;
  coverImage?: string | null;
}

export interface PostDetail extends PostSummary {
  body: PortableTextBlock[];
  toc: TocEntry[];
}

export async function getAuthors(): Promise<Author[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("author");
  return preferCms(await fetchSanityAuthors(), localAuthors).map((author) => {
    const editorial = localAuthors.find((local) => local.slug === author.slug);
    if (!editorial) return author;
    return {
      ...author,
      name: author.name.replace(/\bTessera(?: Labs)?\b/gi, siteConfig.name),
      bio: author.bio?.replace(/\bTessera(?: Labs)?\b/gi, siteConfig.name) ?? editorial.bio,
    };
  });
}

function localPostToDetail(post: BlogPost, authors: Author[]): PostDetail {
  const body = markdownToPortableText(post.body, `${post.slug}-`);
  const { body: _markdown, ...meta } = post;
  void _markdown;
  return {
    ...meta,
    body,
    toc: tableOfContents(body),
    readingMinutes: readingTimeMinutes(portableTextToPlain(body)),
    authorName: authors.find((a) => a.slug === post.author)?.name ?? "Editorial team",
  };
}

export async function getPosts(): Promise<PostSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("blogPost");
  const authors = await getAuthors();
  const cms = await fetchSanityPosts();
  if (cms && cms.length > 0) {
    return cms
      .map((p) => ({
        ...p,
        readingMinutes: (p as { readingMinutes?: number }).readingMinutes ?? 6,
        authorName: authors.find((a) => a.slug === p.author)?.name ?? "Editorial team",
      }))
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  }
  return localPosts
    .map((p) => {
      const { body: _b, toc: _t, ...summary } = localPostToDetail(p, authors);
      void _b;
      void _t;
      return summary;
    })
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export async function getPost(slug: string): Promise<PostDetail | undefined> {
  "use cache";
  cacheLife("hours");
  cacheTag("blogPost", `blogPost:${slug}`);
  const authors = await getAuthors();
  const cms = await fetchSanityPost(slug);
  if (cms) {
    // CMS bodies may also contain image blocks; the renderer handles them.
    const body = (cms.portableBody ?? []) as unknown as PortableTextBlock[];
    return {
      ...cms,
      body,
      toc: tableOfContents(body),
      readingMinutes: readingTimeMinutes(portableTextToPlain(body.filter((b) => b._type === "block" || b._type === "codeBlock"))),
      authorName: authors.find((a) => a.slug === cms.author)?.name ?? "Editorial team",
    };
  }
  const local = localPosts.find((p) => p.slug === slug);
  return local ? localPostToDetail(local, authors) : undefined;
}

export async function getPostsByCategory(category: BlogCategorySlug): Promise<PostSummary[]> {
  return (await getPosts()).filter((p) => p.category === category);
}

/* ------------------------------------------------------------------ */
/* Company                                                             */
/* ------------------------------------------------------------------ */

export async function getEngagementModels(): Promise<EngagementModel[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("engagementModel");
  return preferCms(await fetchSanityEngagementModels(), localEngagementModels);
}

export async function getFaqs(scope: ScopedFaq["scope"] = "general"): Promise<ScopedFaq[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("faq");
  const cms = await fetchSanityFaqs(scope);
  const all = preferCms(cms as ScopedFaq[] | null, localFaqs);
  return all.filter((f) => f.scope === scope);
}

/** Approved testimonials only. An empty list hides the section entirely. */
export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("testimonial");
  const cms = await fetchSanityTestimonials();
  return (cms ?? localTestimonials).filter((t) => t.approved);
}

export async function getJobOpenings(): Promise<JobOpening[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("jobOpening");
  const cms = await fetchSanityJobOpenings();
  return cms ?? localJobOpenings;
}

export async function getJobOpening(slug: string): Promise<JobOpening | undefined> {
  return (await getJobOpenings()).find((j) => j.slug === slug);
}
