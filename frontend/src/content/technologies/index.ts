import type { Technology } from "@/types/content";
import { technologyIndex } from "@agency/shared/content/taxonomy";
import { frontendTechnologies } from "./frontend";
import { backendTechnologies } from "./backend";
import { mobileTechnologies } from "./mobile";
import { databaseTechnologies } from "./data";
import { cloudTechnologies } from "./cloud";
import { platformTechnologies } from "./platforms";
import { aiTechnologies } from "./ai";

const all: Technology[] = [
  ...frontendTechnologies,
  ...backendTechnologies,
  ...mobileTechnologies,
  ...databaseTechnologies,
  ...cloudTechnologies,
  ...platformTechnologies,
  ...aiTechnologies,
];

const bySlug = new Map(all.map((t) => [t.slug, t]));

/** All technologies, in canonical `technologyIndex` order. */
export const technologies: Technology[] = technologyIndex
  .map((entry) => bySlug.get(entry.slug))
  .filter((t): t is Technology => Boolean(t));

export function getLocalTechnology(slug: string): Technology | undefined {
  return bySlug.get(slug as Technology["slug"]);
}
