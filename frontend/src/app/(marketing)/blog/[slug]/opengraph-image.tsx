import { posts } from "@/content/blog";
import { getPost } from "@/lib/content";
import { ogSize, renderOgImage } from "@/lib/seo/og";

export const alt = "Article";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);
  return renderOgImage({ title: post?.title ?? "Insights", eyebrow: "Blog" });
}
