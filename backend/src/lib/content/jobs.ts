import { features } from "@agency/shared/config/features";

/**
 * Checks that a job opening is published and still open. Job openings live in
 * Sanity; without Sanity there are no openings, so every application is
 * rejected with a clear "no longer open" message.
 */
export async function isJobOpen(slug: string): Promise<boolean> {
  if (!features.sanity) return false;
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET!;
  const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION?.trim() || "2026-11-01";
  const groq =
    '*[_type == "jobOpening" && slug.current == $slug && defined(postedAt) && (!defined(validThrough) || validThrough > now())][0]._id';
  const url = new URL(`https://${projectId}.apicdn.sanity.io/v${apiVersion}/data/query/${dataset}`);
  url.searchParams.set("query", groq);
  url.searchParams.set("$slug", JSON.stringify(slug));
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return false;
    const json = (await res.json()) as { result?: string | null };
    return Boolean(json.result);
  } catch (error) {
    console.error("[jobs] Sanity lookup failed", error);
    return false;
  }
}
