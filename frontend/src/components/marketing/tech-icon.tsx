import {
  siDjango,
  siDocker,
  siExpo,
  siExpress,
  siFastapi,
  siFlutter,
  siGithubactions,
  siHtml5,
  siJavascript,
  siLangchain,
  siMongodb,
  siMysql,
  siNestjs,
  siNextdotjs,
  siNginx,
  siNodedotjs,
  siPostgresql,
  siPython,
  siReact,
  siRedis,
  siShopify,
  siSupabase,
  siTailwindcss,
  siTypescript,
  siVercel,
  siWoocommerce,
  siWordpress,
  type SimpleIcon,
} from "simple-icons";
import { BrainCircuit, Cloud, DatabaseZap, Network, Sparkles, TextSearch } from "lucide-react";
import type { TechnologySlug } from "@agency/shared/content/taxonomy";
import { cn } from "@/lib/utils";

/**
 * Technology marks from simple-icons (CC0 paths; trademarks belong to their
 * owners and are used only to identify the technology). Concepts without an
 * official mark use neutral line icons.
 */
const brandIcons: Partial<Record<TechnologySlug, SimpleIcon>> = {
  react: siReact,
  nextjs: siNextdotjs,
  typescript: siTypescript,
  javascript: siJavascript,
  "tailwind-css": siTailwindcss,
  "html-css": siHtml5,
  nodejs: siNodedotjs,
  expressjs: siExpress,
  nestjs: siNestjs,
  python: siPython,
  django: siDjango,
  fastapi: siFastapi,
  "react-native": siReact,
  expo: siExpo,
  flutter: siFlutter,
  postgresql: siPostgresql,
  mongodb: siMongodb,
  mysql: siMysql,
  redis: siRedis,
  docker: siDocker,
  nginx: siNginx,
  vercel: siVercel,
  "github-actions": siGithubactions,
  wordpress: siWordpress,
  shopify: siShopify,
  woocommerce: siWoocommerce,
  supabase: siSupabase,
  langchain: siLangchain,
  langgraph: siLangchain,
};

const conceptIcons: Partial<Record<TechnologySlug, typeof Cloud>> = {
  aws: Cloud,
  "large-language-models": BrainCircuit,
  "vector-databases": DatabaseZap,
  "openai-api": Sparkles,
  rag: TextSearch,
};

export function TechIcon({ slug, className }: { slug: TechnologySlug; className?: string }) {
  const brand = brandIcons[slug];
  if (brand) {
    return (
      <svg viewBox="0 0 24 24" role="img" aria-hidden="true" className={cn("size-5 shrink-0", className)} fill="currentColor">
        <path d={brand.path} />
      </svg>
    );
  }
  const Concept = conceptIcons[slug] ?? Network;
  return <Concept aria-hidden="true" className={cn("size-5 shrink-0", className)} strokeWidth={1.6} />;
}
