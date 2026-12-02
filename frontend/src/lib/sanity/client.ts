import "server-only";
import { createClient, type QueryParams } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "@/sanity/env";

export const sanityClient = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  perspective: "published",
});

/**
 * Fetch from Sanity. Returns null when Sanity is not configured so callers can
 * fall back to local content. Intended to run inside `'use cache'` functions:
 * callers own `cacheTag` / `cacheLife`; tags are also forwarded to fetch.
 */
export async function sanityFetch<T>({
  query,
  params = {},
  tags = [],
}: {
  query: string;
  params?: QueryParams;
  tags?: string[];
}): Promise<T | null> {
  if (!isSanityConfigured) return null;
  return sanityClient.fetch<T>(query, params, {
    cache: "force-cache",
    next: { tags },
  });
}
