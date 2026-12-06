import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Icon } from "@/components/icons";
import {
  ArrowLink,
  Container,
  Section,
  SectionHeader,
} from "@/components/marketing/primitives";
import { serviceIndex, type ServiceSlug } from "@agency/shared/content/taxonomy";
import { cn } from "@/lib/utils";

interface Tile {
  title: string;
  description: string;
  icon: string;
  services: ServiceSlug[];
  href: string;
  featured?: boolean;
  tone?: "ink";
}

const tiles: Tile[] = [
  {
    title: "Product engineering",
    description:
      "Marketing sites, web applications, SaaS products and MVPs — engineered end to end, from data model to deployment.",
    icon: "app-window",
    services: [
      "web-development",
      "web-application-development",
      "custom-software-development",
      "ecommerce-development",
      "saas-development",
      "mvp-development",
    ],
    href: "/services/web-application-development",
    featured: true,
  },
  {
    title: "AI & intelligent solutions",
    description:
      "Assistants, agents and automation grounded in your own data, with evaluation built in from day one.",
    icon: "sparkles",
    services: [
      "ai-development",
      "ai-agents",
      "generative-ai-solutions",
      "ai-chatbot-development",
      "rag-applications",
      "business-process-automation",
    ],
    href: "/services/ai-development",
    featured: true,
    tone: "ink",
  },
  {
    title: "Mobile apps",
    description:
      "Cross-platform iOS and Android apps that share logic with your web product.",
    icon: "smartphone",
    services: ["mobile-app-development"],
    href: "/services/mobile-app-development",
  },
  {
    title: "Design & growth",
    description:
      "Interfaces people understand, and pages fast enough to rank and convert.",
    icon: "pen-tool",
    services: ["ui-ux-design", "seo-performance-optimization"],
    href: "/services/ui-ux-design",
  },
  {
    title: "Cloud & integration",
    description:
      "Infrastructure, CI/CD and the APIs that connect your systems.",
    icon: "cloud",
    services: ["cloud-devops", "api-development-integration"],
    href: "/services/cloud-devops",
  },
  {
    title: "Quality & long-term care",
    description:
      "Testing, maintenance and dedicated engineers for products that keep evolving.",
    icon: "shield-check",
    services: [
      "software-testing-qa",
      "website-maintenance-support",
      "dedicated-development-teams",
    ],
    href: "/services/software-testing-qa",
  },
];

function titleOf(slug: ServiceSlug) {
  return serviceIndex.find((s) => s.slug === slug)?.title ?? slug;
}

export function ServicesBento() {
  return (
    <Section tone="soft" id="services" size="sm">
      <Container>
        <SectionHeader
          eyebrow="Services"
          className="mb-7 md:mb-9"
          title={
            <>
              Everything a digital product needs,{" "}
              <span className="text-muted-foreground">
                under one accountable team.
              </span>
            </>
          }
          lead="Twenty services across three practices. Most projects combine several — a web application with a mobile companion, or an AI assistant added to an existing product."
          action={<ArrowLink href="/services">Explore all services</ArrowLink>}
        />

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {tiles.map((tile) => (
            <article
              key={tile.title}
              className={cn(
                "min-w-0 rounded-2xl border p-5 sm:p-6",
                tile.tone === "ink"
                  ? "surface-ink border-transparent bg-[radial-gradient(ellipse_at_top_right,var(--ink-soft),transparent_72%)]"
                  : "border-border bg-background",
                tile.featured && "lg:col-span-2 lg:p-7",
              )}
            >
              <div className={cn("flex items-center gap-3", !tile.featured && "lg:flex-col lg:items-start")}>
                <span
                  className={cn(
                    "grid size-10 shrink-0 place-items-center rounded-lg bg-brand-soft",
                    tile.tone === "ink" ? "text-blue-200" : "text-brand",
                  )}
                >
                  <Icon name={tile.icon} strokeWidth={1.75} />
                </span>
                <h3 className={tile.featured ? "type-h3" : "type-h4"}>
                  <Link
                    href={tile.href}
                    className="group/title inline-flex items-center gap-2 decoration-1 underline-offset-4 hover:underline"
                  >
                    {tile.title}
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 shrink-0 text-muted-foreground motion-safe:transition-transform motion-safe:group-hover/title:translate-x-0.5"
                    />
                  </Link>
                </h3>
              </div>
              <p className="mt-3 max-w-[48ch] text-sm leading-relaxed text-muted-foreground">
                {tile.description}
              </p>
              <ul
                className={cn(
                  "mt-4 grid gap-x-5",
                  tile.featured && "min-[20rem]:grid-cols-2",
                )}
              >
                {tile.services.map((slug) => (
                  <li key={slug} className="min-w-0 border-t border-border">
                    <Link
                      href={`/services/${slug}`}
                      className={cn(
                        "flex min-h-11 items-center py-2 text-sm leading-snug underline-offset-4 hover:underline",
                        tile.tone === "ink"
                          ? "text-foreground/85 hover:text-blue-200"
                          : "text-foreground/75 hover:text-brand",
                      )}
                    >
                      {titleOf(slug)}
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Container>
    </Section>
  );
}
