import type { Metadata } from "next";
import { Reveal } from "@/components/animations/reveal";
import { PostCard } from "@/components/marketing/post-card";
import { ArrowLink, Container, Section, SectionHeader } from "@/components/marketing/primitives";
import { EngagementSection } from "@/components/sections/home/engagement";
import { FeaturedWork } from "@/components/sections/home/featured-work";
import { HomeHero } from "@/components/sections/home/hero";
import { IndustriesSection } from "@/components/sections/home/industries";
import { HomeIntro } from "@/components/sections/home/intro";
import { ServicesBento } from "@/components/sections/home/services-bento";
import { TechStackSection } from "@/components/sections/home/tech-stack";
import { WhyUsSection } from "@/components/sections/home/why-us";
import { FaqSection } from "@/components/sections/faq-section";
import { FinalCta } from "@/components/sections/final-cta";
import { ProcessTimeline } from "@/components/sections/process-timeline";
import { TestimonialsSection } from "@/components/sections/testimonials";
import { differentiators, processSteps } from "@/content/company";
import { siteConfig } from "@agency/shared/config/site";
import { getEngagementModels, getFaqs, getFeaturedProjects, getIndustries, getPosts, getTestimonials } from "@/lib/content";

export const metadata: Metadata = {
  title: { absolute: siteConfig.seo.defaultTitle },
  description:
    `${siteConfig.name} builds websites, web and mobile applications, SaaS products and practical AI systems for growing businesses in the US, UK, Europe, the Gulf and APAC.`,
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [projects, industries, models, posts, faqs, testimonials] = await Promise.all([
    getFeaturedProjects(),
    getIndustries(),
    getEngagementModels(),
    getPosts(),
    getFaqs("general"),
    getTestimonials(),
  ]);

  return (
    <>
      <HomeHero />
      <HomeIntro />
      <ServicesBento />

      <Section id="work">
        <Container>
          <SectionHeader
            eyebrow="Selected work"
            index="03"
            title={
              <>
                Real projects, <span className="text-muted-foreground">with the source code to prove it.</span>
              </>
            }
            lead="Founder-built products with public repositories and live demos. Each write-up covers the problem, the architecture and the trade-offs."
            action={<ArrowLink href="/portfolio">View the full portfolio</ArrowLink>}
          />
          <FeaturedWork
            projects={projects.map((p) => ({
              slug: p.slug,
              title: p.title,
              tagline: p.tagline,
              summary: p.summary,
              kind: p.kind,
              status: p.status,
              categories: p.categories,
              stack: p.stack,
              links: p.links,
              images: p.images.slice(0, 1),
              accent: p.accent,
              architecture: p.architecture,
            }))}
          />
        </Container>
      </Section>

      <IndustriesSection industries={industries.map(({ slug, name, summary }) => ({ slug, name, summary }))} />
      <TechStackSection />
      <WhyUsSection points={differentiators} />

      <Section tone="soft">
        <Container>
          <SectionHeader
            eyebrow="Process"
            index="07"
            title={
              <>
                Seven phases, <span className="text-muted-foreground">no surprises.</span>
              </>
            }
            lead="Every project follows the same disciplined path from discovery to long-term support. Select a phase to see what happens and what you receive."
            action={<ArrowLink href="/methodology">Our methodology</ArrowLink>}
          />
          <ProcessTimeline steps={processSteps} />
        </Container>
      </Section>

      <EngagementSection models={models} />
      <TestimonialsSection testimonials={testimonials} />

      {posts.length > 0 && (
        <Section tone="soft">
          <Container>
            <SectionHeader
              eyebrow="Insights"
              index="09"
              title={
                <>
                  Notes from the studio <span className="text-muted-foreground">on building software well.</span>
                </>
              }
              action={<ArrowLink href="/blog">All articles</ArrowLink>}
            />
            <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {posts.slice(0, 3).map((post, i) => (
                <Reveal key={post.slug} delay={i * 0.06}>
                  <PostCard post={post} />
                </Reveal>
              ))}
            </div>
          </Container>
        </Section>
      )}

      <FaqSection
        faqs={faqs}
        index="10"
        aside={
          <p className="leading-relaxed">
            Something else on your mind? <ArrowLink href="/get-quote">Ask us directly</ArrowLink>
          </p>
        }
      />
      <FinalCta />
    </>
  );
}
