import type { MetadataRoute } from "next";
import { absoluteUrl } from "@agency/shared/config/site";
import { legalPages } from "@/content/legal";
import { blogCategories, industryIndex, projectCategories, serviceIndex, technologyIndex } from "@agency/shared/content/taxonomy";
import { getJobOpenings, getPosts, getProjects } from "@/lib/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts, jobs] = await Promise.all([getProjects(), getPosts(), getJobOpenings()]);
  const entry = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "monthly", lastModified?: string) => ({
    url: absoluteUrl(path),
    priority,
    changeFrequency,
    ...(lastModified ? { lastModified } : {}),
  });

  const categoriesWithProjects = projectCategories.filter((c) => projects.some((p) => p.categories.includes(c.slug)));

  return [
    entry("/", 1, "weekly"),
    ...["/services", "/technologies", "/industries", "/portfolio", "/blog", "/get-quote", "/contact"].map((p) => entry(p, 0.9, "weekly")),
    ...["/about", "/team", "/mission-and-vision", "/methodology", "/why-choose-us", "/engagement-models", "/careers", "/portfolio/case-studies"].map((p) =>
      entry(p, 0.6),
    ),
    ...serviceIndex.map((s) => entry(`/services/${s.slug}`, 0.8)),
    ...technologyIndex.map((t) => entry(`/technologies/${t.slug}`, 0.6)),
    ...industryIndex.map((i) => entry(`/industries/${i.slug}`, 0.7)),
    ...categoriesWithProjects.map((c) => entry(`/portfolio/category/${c.slug}`, 0.5)),
    ...projects.map((p) => entry(`/portfolio/${p.slug}`, 0.7)),
    ...blogCategories.map((c) => entry(`/blog/category/${c.slug}`, 0.4, "weekly")),
    ...posts.map((p) => entry(`/blog/${p.slug}`, 0.6, "monthly", p.updatedAt ?? p.publishedAt)),
    ...jobs.map((j) => entry(`/careers/${j.slug}`, 0.5, "weekly", j.postedAt)),
    ...legalPages.map((l) => entry(`/legal/${l.slug}`, 0.2, "yearly", l.updatedAt)),
  ];
}
