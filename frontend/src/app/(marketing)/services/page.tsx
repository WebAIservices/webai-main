import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Icon } from "@/components/icons";
import { PageHero } from "@/components/marketing/page-hero";
import { Container, CtaLink, Section } from "@/components/marketing/primitives";
import { FinalCta } from "@/components/sections/final-cta";
import { serviceGroups, serviceIndex } from "@agency/shared/content/taxonomy";
import { getServices } from "@/lib/content";
import { withSocial } from "@/lib/seo/metadata";

export const metadata: Metadata = withSocial({
  title: "Software Development Services",
  description:
    "Website, web application, mobile, SaaS and MVP development, practical AI solutions, and the design, cloud, QA and support work that keeps software healthy.",
  alternates: { canonical: "/services" },
});

export default async function ServicesPage() {
  const services = await getServices();
  return (
    <>
      <PageHero
        crumbs={[{ label: "Services", href: "/services" }]}
        eyebrow="Services"
        title={
          <>
            Twenty services. <span className="text-muted-foreground">One accountable team.</span>
          </>
        }
        lead="Product engineering, applied AI, and the design, infrastructure and quality work around them. Pick a starting point — most projects combine several."
        actions={<CtaLink href="/get-quote">Get a quote</CtaLink>}
      />
      {serviceGroups.map((group, gi) => (
        <Section key={group.id} tone={gi % 2 === 1 ? "soft" : "paper"} size="sm" id={group.id}>
          <Container className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="type-meta text-brand">{String(gi + 1).padStart(2, "0")}</p>
              <h2 className="type-h2 mt-4">{group.title}</h2>
              <p className="mt-4 max-w-sm text-muted-foreground">{group.description}</p>
            </div>
            <ul className="grid border-t border-border sm:grid-cols-2 lg:col-span-8">
              {services
                .filter((s) => s.group === group.id)
                .map((service) => (
                  <li key={service.slug} className="border-b border-border sm:odd:pr-8 sm:even:pl-8 sm:even:border-l">
                    <Link href={`/services/${service.slug}`} className="group block py-7">
                      <div className="flex items-start justify-between gap-4">
                        <span className="flex items-center gap-3">
                          <Icon name={serviceIconFor(service.slug)} className="size-5 text-muted-foreground transition-colors group-hover:text-brand" />
                          <span className="font-heading text-[1.15rem] font-medium transition-colors group-hover:text-brand">{service.title}</span>
                        </span>
                        <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                      <p className="mt-3 text-[0.95rem] leading-relaxed text-muted-foreground">{service.summary}</p>
                      <p className="mt-4 font-mono text-[0.72rem] tracking-wide text-muted-foreground/80 uppercase">
                        {service.capabilities.slice(0, 3).join(" · ")}
                      </p>
                    </Link>
                  </li>
                ))}
            </ul>
          </Container>
        </Section>
      ))}
      <FinalCta />
    </>
  );
}

function serviceIconFor(slug: string) {
  return serviceIndex.find((s) => s.slug === slug)?.icon;
}
