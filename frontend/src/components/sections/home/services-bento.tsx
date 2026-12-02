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
  className: string;
  tone?: "ink" | "soft";
  visual?: "browser" | "retrieval" | "phone";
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
    className: "lg:col-span-7 lg:row-span-2",
    visual: "browser",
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
    className: "lg:col-span-5",
    tone: "ink",
    visual: "retrieval",
  },
  {
    title: "Mobile apps",
    description:
      "Cross-platform iOS and Android apps that share logic with your web product.",
    icon: "smartphone",
    services: ["mobile-app-development"],
    href: "/services/mobile-app-development",
    className: "lg:col-span-5",
    visual: "phone",
  },
  {
    title: "Design & growth",
    description:
      "Interfaces people understand, and pages fast enough to rank and convert.",
    icon: "pen-tool",
    services: ["ui-ux-design", "seo-performance-optimization"],
    href: "/services/ui-ux-design",
    className: "lg:col-span-4",
    tone: "soft",
  },
  {
    title: "Cloud & integration",
    description:
      "Infrastructure, CI/CD and the APIs that connect your systems.",
    icon: "cloud",
    services: ["cloud-devops", "api-development-integration"],
    href: "/services/cloud-devops",
    className: "lg:col-span-4",
    tone: "soft",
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
    className: "lg:col-span-4",
    tone: "soft",
  },
];

function titleOf(slug: ServiceSlug) {
  return serviceIndex.find((s) => s.slug === slug)?.title ?? slug;
}

export function ServicesBento() {
  return (
    <Section tone="soft" id="services">
      <Container>
        <SectionHeader
          eyebrow="Services"
          index="02"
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

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-12 lg:auto-rows-[minmax(13rem,auto)]">
          {tiles.map((tile, index) => (
            <article
              key={tile.title}
              className={cn(
                "group relative flex flex-col overflow-hidden rounded-2xl border p-7 transition-[border-color,box-shadow] duration-300 sm:p-8",
                tile.tone === "ink"
                  ? "surface-ink border-transparent"
                  : "border-border bg-background hover:border-foreground/15 hover:shadow-[0_20px_40px_-28px_rgb(11_17_32/0.3)]",
                tile.className,
              )}
            >
              <div
                className={cn(
                  "flex items-center gap-3 font-mono text-[0.72rem] tracking-wide",
                  tile.tone === "ink"
                    ? "text-white/55"
                    : "text-muted-foreground",
                )}
              >
                <span
                  className={
                    tile.tone === "ink" ? "text-[#93b4ff]" : "text-brand"
                  }
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  aria-hidden="true"
                  className="h-px w-6 bg-current opacity-40"
                />
                <Icon name={tile.icon} className="size-4" strokeWidth={1.75} />
              </div>
              <h3 className="type-h3 mt-6">
                <Link
                  href={tile.href}
                  className="group/title inline-flex items-center gap-2 decoration-1 underline-offset-[6px] hover:underline"
                >
                  {tile.title}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-5 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                  />
                </Link>
              </h3>
              <p className="mt-3 max-w-md text-[0.975rem] leading-relaxed text-muted-foreground">
                {tile.description}
              </p>
              {/* {tile.visual === "browser" && <PipelineVisual />} */}{" "}
              {tile.visual === "retrieval" && <RetrievalVisual />}
              <ul
                className={cn(
                  "mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-8",
                  tile.visual === "browser" && "lg:pt-10",
                )}
              >
                {tile.services.map((slug) => (
                  <li key={slug}>
                    <Link
                      href={`/services/${slug}`}
                      className={cn(
                        "text-[0.875rem] underline-offset-4 transition-colors hover:underline",
                        tile.tone === "ink"
                          ? "text-white/75 hover:text-white"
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

/** A release moving through the delivery pipeline (decorative; no metrics implied). */
function PipelineVisual() {
  const steps = [
    { k: "commit", v: "feat: booking reminders", state: "done" },
    { k: "review", v: "Approved by a second engineer", state: "done" },
    { k: "tests", v: "Unit + end-to-end passing", state: "done" },
    { k: "preview", v: "Staging link shared with you", state: "done" },
    { k: "release", v: "Deploying to production", state: "active" },
  ];
  return (
    <ol aria-hidden="true" className="mt-8 hidden flex-1 flex-col justify-center gap-2 rounded-xl border border-border bg-paper-soft p-4 font-mono text-[0.74rem] sm:flex">
      {steps.map((step) => (
        <li key={step.k} className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2.5">
          <span className={cn("size-2 shrink-0 rounded-full", step.state === "done" ? "bg-emerald-500" : "animate-pulse bg-brand")} />
          <span className="w-16 shrink-0 tracking-wider text-muted-foreground uppercase">{step.k}</span>
          <span className="truncate">{step.v}</span>
        </li>
      ))}
    </ol>
  );
}

/** Retrieval-augmented generation in three steps (decorative). */
function RetrievalVisual() {
  const steps = [
    { k: "query", v: "“What is our refund policy?”" },
    { k: "retrieve", v: "policies/refunds.md · §2.1" },
    { k: "answer", v: "Grounded reply + citation" },
  ];
  return (
    <ol aria-hidden="true" className="mt-7 space-y-2 font-mono text-[0.72rem]">
      {steps.map((step, i) => (
        <li
          key={step.k}
          className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2"
        >
          <span
            className={cn(
              "w-16 shrink-0 uppercase tracking-wider",
              i === 2 ? "text-[#c4b5fd]" : "text-white/45",
            )}
          >
            {step.k}
          </span>
          <span className="truncate text-white/80">{step.v}</span>
        </li>
      ))}
    </ol>
  );
}
