import { describe, expect, it } from "vitest";
import { posts } from "@/content/blog";
import { industries } from "@/content/industries";
import { projects } from "@/content/projects";
import { services } from "@/content/services";
import { industryIndex, serviceIndex, technologyIndex } from "@agency/shared/content/taxonomy";
import { technologies } from "@/content/technologies";
import { kindLabel } from "@/components/marketing/project-labels";

const bannedClaims = /\b(\d+\+?\s*(years|clients|projects|countries)|award[- ]winning|world[- ]class|#1|number one|guarantee(d)?)\b/i;

describe("content coverage", () => {
  it("has a page for every taxonomy entry", () => {
    expect(services.map((s) => s.slug)).toEqual(serviceIndex.map((s) => s.slug));
    expect(technologies.map((t) => t.slug)).toEqual(technologyIndex.map((t) => t.slug));
    expect(industries.map((i) => i.slug)).toEqual(industryIndex.map((i) => i.slug));
  });

  it("only cross-links to slugs that exist", () => {
    const serviceSlugs = new Set(serviceIndex.map((s) => s.slug));
    const techSlugs = new Set(technologyIndex.map((t) => t.slug));
    const industrySlugs = new Set(industryIndex.map((i) => i.slug));
    for (const s of services) {
      s.related.forEach((r) => expect(serviceSlugs.has(r)).toBe(true));
      s.technologies.forEach((t) => expect(techSlugs.has(t)).toBe(true));
      s.industries.forEach((i) => expect(industrySlugs.has(i)).toBe(true));
    }
    for (const t of technologies) t.related.forEach((r) => expect(techSlugs.has(r)).toBe(true));
  });
});

describe("SEO metadata", () => {
  const all = [
    ...services.map((s) => ({ path: `/services/${s.slug}`, ...s.seo })),
    ...technologies.map((t) => ({ path: `/technologies/${t.slug}`, ...t.seo })),
    ...industries.map((i) => ({ path: `/industries/${i.slug}`, ...i.seo })),
    ...projects.map((p) => ({ path: `/portfolio/${p.slug}`, ...p.seo })),
    ...posts.map((p) => ({ path: `/blog/${p.slug}`, ...p.seo })),
  ];

  it("uses unique titles and descriptions", () => {
    expect(new Set(all.map((a) => a.title)).size).toBe(all.length);
    expect(new Set(all.map((a) => a.description)).size).toBe(all.length);
  });

  it("keeps titles and descriptions within search-result limits", () => {
    const tooLong = all.filter((a) => a.title.length > 65 || a.description.length > 170 || a.description.length < 70);
    expect(tooLong.map((a) => `${a.path} (${a.title.length}/${a.description.length})`)).toEqual([]);
  });
});

describe("honesty guardrails", () => {
  it("contains no unverifiable claims in service, technology or industry copy", () => {
    // FAQ questions are the buyer's words ("Can you guarantee…?"), so only answers and copy are checked.
    const texts = [...services, ...technologies, ...industries].map((x) => JSON.stringify(x).replace(/"question":"[^"]*"/g, ""));
    const offenders = texts.filter((t) => bannedClaims.test(t)).map((t) => t.slice(0, 80));
    expect(offenders).toEqual([]);
  });

  it("labels every portfolio project and never presents founder work as client work", () => {
    for (const p of projects) {
      expect(kindLabel[p.kind]).toBeTruthy();
      expect(p.kind).not.toBe("client-project");
      expect(p.outcomes).toEqual([]);
    }
  });
});
