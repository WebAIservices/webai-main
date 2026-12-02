/**
 * Client-side helper for the site's JSON API. Every route returns the same
 * envelope (see src/lib/api/response.ts):
 *   { ok: true, data }  |  { ok: false, error: { code, message, fields? } }
 */

export interface ApiError {
  code: string;
  message: string;
  fields?: Record<string, string>;
}

export type ApiResult<T> = { ok: true; data: T } | { ok: false; error: ApiError };

export async function postJson<T>(url: string, body: unknown, init?: RequestInit): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      ...init,
    });
    const json = (await res.json().catch(() => null)) as ApiResult<T> | null;
    if (json && typeof json === "object" && "ok" in json) return json;
    return { ok: false, error: { code: "bad_response", message: "Unexpected response from the server. Please try again." } };
  } catch {
    return {
      ok: false,
      error: { code: "network_error", message: "We couldn't reach the server. Check your connection and try again." },
    };
  }
}

/** Public base URL of the backend API (backend), used by browser-side form posts. */
export const PUBLIC_API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");

export const apiUrl = (path: string) => `${PUBLIC_API_URL}${path}`;
