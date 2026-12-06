import type { Metadata } from "next";
import { siteConfig } from "@agency/shared/config/site";

/**
 * Completes a page's metadata with Open Graph and Twitter tags that match it.
 *
 * Next.js merges metadata shallowly: a page that sets `openGraph` replaces the
 * root layout's, and a page that does not inherits the root's values. Every
 * indexable page therefore passes its metadata through here, so og:url always
 * equals the page's canonical URL and og:title/description match the page.
 * Values the page sets itself (for example `type: "article"`) win.
 */
export function withSocial(meta: Metadata): Metadata {
  const canonical = meta.alternates?.canonical;
  const path = typeof canonical === "string" ? canonical : canonical instanceof URL ? canonical.pathname : undefined;
  const title = socialTitle(meta.title);
  const description = typeof meta.description === "string" ? meta.description : undefined;

  return {
    ...meta,
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      locale: "en_US",
      ...(path ? { url: path } : {}),
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      ...meta.openGraph,
    },
    twitter: {
      card: "summary_large_image",
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
      ...meta.twitter,
    },
  };
}

function socialTitle(title: Metadata["title"]): string | undefined {
  if (!title) return undefined;
  if (typeof title === "string") return siteConfig.seo.titleTemplate.replace("%s", title);
  if ("absolute" in title && title.absolute) return title.absolute;
  if ("default" in title && title.default) return title.default;
  return undefined;
}
