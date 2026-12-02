"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { PostCard } from "@/components/marketing/post-card";
import type { PostSummary } from "@/lib/content";

/** Client-side search over the (small) article list; the page itself stays static. */
export function BlogBrowser({ posts }: { posts: PostSummary[] }) {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter((p) => [p.title, p.excerpt, ...p.tags].join(" ").toLowerCase().includes(q));
  }, [posts, query]);

  return (
    <div>
      <div className="relative max-w-md">
        <label htmlFor="blog-search" className="sr-only">
          Search articles
        </label>
        <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          id="blog-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search articles"
          className="h-11 w-full rounded-[10px] border border-input bg-background pr-10 pl-10 text-[0.95rem] outline-none transition-colors focus:border-brand focus:ring-3 focus:ring-brand/15"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
      <p role="status" className="mt-4 text-[0.85rem] text-muted-foreground">
        {query ? `${results.length} ${results.length === 1 ? "article" : "articles"} match “${query}”` : `${posts.length} articles`}
      </p>
      {results.length > 0 ? (
        <div className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {results.map((post) => (
            <PostCard key={post.slug} post={post} headingLevel="h2" />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
          No articles match your search. Try a broader term.
        </div>
      )}
    </div>
  );
}
