import type { MetadataRoute } from "next";
import { absoluteUrl, siteConfig } from "@agency/shared/config/site";

export default function robots(): MetadataRoute.Robots {
  // Only the production host is indexable; previews and staging stay out of search.
  const indexable = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : process.env.NODE_ENV === "production";
  if (!indexable) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard", "/studio", "/api/", "/login", "/auth/", "/get-quote/thank-you"],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: siteConfig.url,
  };
}
