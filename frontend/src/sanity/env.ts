/**
 * Sanity connection settings. Never throws: when the project id is missing the
 * site renders local content and nothing calls the Sanity API.
 */
const rawProjectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim() ?? "";

export const isSanityConfigured = rawProjectId.length > 0;

/** Placeholder keeps imports (e.g. sanity.config.ts) from crashing when unset. */
export const projectId = isSanityConfigured ? rawProjectId : "unconfigured";

export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || "production";

export const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION?.trim() || "2026-11-01";

export const studioBasePath = "/studio";
