import type { Service } from "@/types/content";
import { serviceIndex } from "@agency/shared/content/taxonomy";
import { developmentServices } from "./development";
import { aiServices } from "./ai";
import { digitalServices } from "./digital";

const all = [...developmentServices, ...aiServices, ...digitalServices];

export const services: Service[] = serviceIndex.map((entry) => {
  const service = all.find((s) => s.slug === entry.slug);
  if (!service) throw new Error(`Missing service content for "${entry.slug}"`);
  return service;
});

export function getLocalService(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}
