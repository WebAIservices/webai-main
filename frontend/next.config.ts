import path from "node:path";
import type { NextConfig } from "next";
import { securityHeaders } from "./src/lib/security/headers";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  reactStrictMode: true,
  // Shared hosting has a low process limit. Keep prerendering serial for that build.
  ...(process.env.WEB_BUILD_SERIAL === "1" && {
    experimental: { cpus: 1, staticGenerationMaxConcurrency: 1 },
  }),
  // The shared workspace package ships TypeScript source.
  transpilePackages: ["@agency/shared"],
  turbopack: {
    root: path.join(__dirname, ".."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
  async redirects() {
    return [
      { source: "/contact", destination: "/get-quote", permanent: true },
      { source: "/get-quote/thank-you", destination: "/get-quote", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders({ studio: false }),
      },
      {
        source: "/studio/:path*",
        headers: securityHeaders({ studio: true }),
      },
      {
        source: "/dashboard/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
