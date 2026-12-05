import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseAuthConfig } from "@agency/shared/config/supabase";
import { blogCategories, industryIndex, projectCategories, serviceIndex, technologyIndex } from "@agency/shared/content/taxonomy";

/**
 * Runs before /dashboard, /login and /auth routes:
 * - refreshes the Supabase session cookie once per navigation;
 * - sends unauthenticated visitors of /dashboard to /login.
 * Role and active-status checks happen server-side in the dashboard and in
 * Postgres RLS — this layer is only the first gate.
 */
/** Marketing routes whose slugs come from the fixed taxonomy. */
const knownSlugs: Record<string, Set<string>> = {
  services: new Set(serviceIndex.map((s) => s.slug)),
  technologies: new Set(technologyIndex.map((t) => t.slug)),
  industries: new Set(industryIndex.map((i) => i.slug)),
  "portfolio/category": new Set(projectCategories.map((c) => c.slug)),
  "blog/category": new Set(blogCategories.map((c) => c.slug)),
};

function isUnknownTaxonomySlug(pathname: string): boolean {
  const match = /^\/(services|technologies|industries|portfolio\/category|blog\/category)\/([^/]+)\/?$/.exec(pathname);
  if (!match) return false;
  return !knownSlugs[match[1]!]?.has(decodeURIComponent(match[2]!));
}

export async function proxy(request: NextRequest) {
  // Unknown taxonomy slugs get a real 404 status (not a soft 404).
  if (isUnknownTaxonomySlug(request.nextUrl.pathname)) {
    return NextResponse.rewrite(new URL("/__not-found", request.url), { status: 404 });
  }

  const config = getSupabaseAuthConfig();
  const isDashboard = request.nextUrl.pathname.startsWith("/dashboard");

  if (!config) {
    // Without Supabase only the development demo mode can sign in; in
    // production the dashboard is closed.
    if (isDashboard && process.env.NODE_ENV === "production") {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
        for (const [k, v] of Object.entries(headers ?? {})) response.headers.set(k, v);
      },
    },
  });

  // getClaims() verifies the JWT; it also refreshes an expired session.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);

  if (isDashboard && !signedIn) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(login);
  }
  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/login",
    "/auth/:path*",
    "/services/:slug",
    "/technologies/:slug",
    "/industries/:slug",
    "/portfolio/category/:slug",
    "/blog/category/:slug",
  ],
};
