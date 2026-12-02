import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { metadata as studioMetadata, viewport as studioViewport } from "next-sanity/studio";
import { isSanityConfigured } from "@/sanity/env";
import { Studio } from "./studio";

export const metadata: Metadata = {
  ...studioMetadata,
  title: "Content Studio",
  robots: { index: false, follow: false },
};

export const viewport = studioViewport;

export function generateStaticParams() {
  return [{ tool: [] as string[] }];
}

/** The Studio is a client application; mark the route as request-time. */
async function RequestTimeMarker() {
  await connection();
  return null;
}

export default function StudioPage() {
  if (isSanityConfigured)
    return (
      <>
        <Studio />
        <Suspense fallback={null}>
          <RequestTimeMarker />
        </Suspense>
      </>
    );

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper-soft px-6 py-16">
      <div className="w-full max-w-xl rounded-2xl border border-border bg-background p-8">
        <p className="type-eyebrow text-muted-foreground">Content Studio</p>
        <h1 className="type-h3 mt-3">Sanity is not configured yet</h1>
        <p className="mt-3 text-muted-foreground">
          The website is currently showing its built-in content. To edit content here, create a Sanity project and add
          these environment variables, then restart the server:
        </p>
        <pre className="mt-5 overflow-x-auto rounded-lg bg-ink p-4 font-mono text-sm text-white">
{`NEXT_PUBLIC_SANITY_PROJECT_ID=your-project-id
NEXT_PUBLIC_SANITY_DATASET=production`}
        </pre>
        <p className="mt-4 text-sm text-muted-foreground">Step-by-step instructions: docs/CMS_GUIDE.md</p>
      </div>
      <Suspense fallback={null}>
        <RequestTimeMarker />
      </Suspense>
    </main>
  );
}
