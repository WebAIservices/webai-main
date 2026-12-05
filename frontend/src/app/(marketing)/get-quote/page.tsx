import type { Metadata } from "next";
import { Clock, Globe2, Mail, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { PageHero } from "@/components/marketing/page-hero";
import { Container, Section } from "@/components/marketing/primitives";
import { FaqSection } from "@/components/sections/faq-section";
import { siteConfig } from "@agency/shared/config/site";
import { getFaqs } from "@/lib/content";

export const metadata: Metadata = {
  title: "Get a Quote",
  description: "Talk directly with the WebAIServices founders about your project, request a quote or ask for a free consultation. We reply within one business day.",
  alternates: { canonical: "/get-quote" },
};

export default async function GetQuotePage() {
  const faqs = await getFaqs("contact");
  const { email, salesEmail, phone, whatsapp, availability, responseTime } = siteConfig.contact;
  const contactEmail = email ?? salesEmail;
  const contactLinks = [
    { icon: Mail, label: "Email", value: contactEmail, href: `mailto:${contactEmail}` },
    { icon: Phone, label: "Phone", value: phone, href: `tel:${phone?.replace(/\s+/g, "")}` },
    { icon: MessageCircle, label: "WhatsApp", value: whatsapp, href: `https://wa.me/${whatsapp?.replace(/\D/g, "")}` },
  ].filter(({ value }) => value);
  const details = [
    { icon: Clock, title: "A founder reads your message", text: "We reply directly, usually with a few clarifying questions." },
    { icon: ShieldCheck, title: "Free consultation", text: "We can arrange a short call to talk through your needs. A mutual NDA is available on request." },
    { icon: Globe2, title: "Working internationally", text: availability },
  ];

  return (
    <>
      <PageHero
        crumbs={[{ label: "Get a Quote", href: "/get-quote" }]}
        title={<>Talk to the people <span className="text-muted-foreground">who will build it.</span></>}
        lead={`${responseTime} You’ll speak directly with a founder. No sales scripts.`}
      />
      <Section size="sm">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <h2 className="type-h3 mb-8">Send us a message</h2>
            <EnquiryForm />
          </div>
          <aside className="space-y-8 lg:col-span-5">
            <ul className="space-y-6">
              {details.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border">
                    <Icon className="size-4.5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-medium">{title}</span>
                    <span className="mt-0.5 block text-[0.9rem] text-muted-foreground">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
            {contactLinks.length > 0 && (
              <ul className="divide-y divide-border rounded-2xl border border-border">
                {contactLinks.map(({ icon: Icon, label, value, href }) => (
                  <li key={label}>
                    <a href={href} className="flex items-center gap-4 p-5 hover:bg-paper-soft">
                      <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                      <span className="min-w-0 break-words">
                        <span className="block text-[0.8rem] text-muted-foreground">{label}</span>
                        <span className="font-medium">{value}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </Container>
      </Section>
      <FaqSection faqs={faqs} tone="soft" title="Before you get in touch" />
    </>
  );
}
