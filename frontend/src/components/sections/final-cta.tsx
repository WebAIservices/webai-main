import { CtaLink } from "@/components/marketing/primitives";
import { siteConfig } from "@agency/shared/config/site";

export function FinalCta({
  title = (
    <>
      Have an idea? <span className="text-white/55">Let&apos;s build something extraordinary.</span>
    </>
  ),
  lead = "Tell us what you are trying to achieve. A founder will reply within one business day with next steps — or an honest note if we are not the right fit.",
}: {
  title?: React.ReactNode;
  lead?: string;
}) {
  const scheduling = siteConfig.contact.schedulingUrl;
  return (
    <section className="surface-ink relative overflow-hidden border-b border-white/10">
      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_60%_80%_at_50%_100%,black,transparent)]"
      />
      <div className="container-page section-y relative">
        <div className="max-w-4xl">
          <h2 className="type-h1 text-white">{title}</h2>
          <p className="type-lead mt-6 max-w-2xl text-white/60">{lead}</p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <CtaLink href="/get-quote">Get a free quote</CtaLink>
            <CtaLink href={scheduling ? "/contact#schedule" : "/contact"} variant="outline" className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white">
              Schedule a consultation
            </CtaLink>
          </div>
        </div>
      </div>
    </section>
  );
}
