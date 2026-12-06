import type { Metadata } from "next";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { Container, Section } from "@/components/marketing/primitives";
import { FaqSection } from "@/components/sections/faq-section";
import { Breadcrumbs } from "@/components/seo/breadcrumbs";
import { siteConfig } from "@agency/shared/config/site";
import { getFaqs } from "@/lib/content";
import "./conversation-visual.css";
import { withSocial } from "@/lib/seo/metadata";

export const metadata: Metadata = withSocial({
  title: "Get a Quote",
  description: "Talk directly with the WebAIServices founders about your project, request a quote or ask for a free consultation. We reply within one business day.",
  alternates: { canonical: "/get-quote" },
});

export default async function GetQuotePage() {
  const faqs = await getFaqs("contact");
  const { email, salesEmail, phone, whatsapp } = siteConfig.contact;
  const contactEmail = email ?? salesEmail;
  const contactLinks = [
    { icon: Mail, label: "Email", value: contactEmail, href: `mailto:${contactEmail}` },
    { icon: Phone, label: "Phone", value: phone, href: `tel:${phone?.replace(/\s+/g, "")}` },
    { icon: MessageCircle, label: "WhatsApp", value: whatsapp, href: `https://wa.me/${whatsapp?.replace(/\D/g, "")}` },
  ].filter(({ value }) => value);

  return (
    <>
      <Section size="none" className="relative border-b border-border pt-3 pb-10 sm:pt-6 sm:pb-12 lg:pt-8 lg:pb-16 lg:[@media(max-height:44rem)]:pt-3">
        <div
          aria-hidden="true"
          className="bg-grid pointer-events-none absolute inset-0 hidden opacity-60 [mask-image:radial-gradient(ellipse_45%_75%_at_24%_5%,black,transparent)] lg:block"
        />
        <Container className="relative max-w-[38rem] lg:max-w-[70rem]">
          <Breadcrumbs items={[{ label: "Get a Quote", href: "/get-quote" }]} className="hidden sm:block" />
          <div className="grid grid-cols-1 items-start gap-y-6 sm:mt-4 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:grid-rows-[auto_1fr] lg:gap-x-14 lg:gap-y-8 lg:[@media(max-height:44rem)]:mt-3 xl:gap-x-18">
            <div className="row-start-2 min-w-0 lg:col-start-1 lg:row-start-1 lg:mt-6">
              <h1 className="type-h4 lg:type-h2">
                Let’s <span className="text-brand">connect.</span>
              </h1>
              <div className="quote-conversation" aria-hidden="true">
                <div className="quote-conversation-scene">
                  <div className="quote-conversation-platform" />
                  <div className="quote-conversation-bubble quote-conversation-message">
                    <span className="quote-conversation-lines"><span /><span /></span>
                  </div>
                  <div className="quote-conversation-bubble quote-conversation-reply">
                    <span className="quote-conversation-dots"><span /><span /><span /></span>
                  </div>
                </div>
              </div>
            </div>
            <section
              aria-labelledby="enquiry-heading"
              className="col-start-1 row-start-1 min-w-0 rounded-2xl bg-card p-3 shadow-sm ring-1 ring-border min-[22.5rem]:p-4 sm:p-6 lg:col-start-2 lg:row-end-3 lg:px-7"
            >
              <h2 id="enquiry-heading" className="type-h3 mb-3 sm:mb-5">Send us a message</h2>
              <EnquiryForm />
            </section>
            {contactLinks.length > 0 && (
              <aside className="lg:col-start-1 lg:row-start-2">
                <ul className="divide-y divide-border border-y border-border">
                  {contactLinks.map(({ icon: Icon, label, value, href }) => (
                    <li key={label}>
                      <a href={href} className="flex items-center gap-3 py-3 hover:text-brand">
                        <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                        <span className="min-w-0 break-words">
                          <span className="block text-[0.8rem] text-muted-foreground">{label}</span>
                          <span className="font-medium">{value}</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </aside>
            )}
          </div>
        </Container>
      </Section>
      <FaqSection faqs={faqs} tone="soft" title="Before you get in touch" />
    </>
  );
}
