import type { Metadata } from "next";
import { Globe2, Mail, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { SchedulerEmbed } from "@/components/forms/scheduler-embed";
import { PageHero } from "@/components/marketing/page-hero";
import { ArrowLink, Container, Section } from "@/components/marketing/primitives";
import { FaqSection } from "@/components/sections/faq-section";
import { siteConfig } from "@agency/shared/config/site";
import { getFaqs } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Talk to the founders of ${siteConfig.name} about a new project, an existing product or a partnership. We reply within one business day.`,
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const faqs = await getFaqs("contact");
  const { email, phone, whatsapp, schedulingUrl, availability, responseTime } = siteConfig.contact;
  return (
    <>
      <PageHero
        crumbs={[{ label: "Contact", href: "/contact" }]}
        eyebrow="Contact"
        title={
          <>
            Talk to the people <span className="text-muted-foreground">who will build it.</span>
          </>
        }
        lead={`${responseTime} No sales scripts — just a direct conversation about what you need.`}
      />
      <Section size="sm">
        <Container className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="type-h3">Send us a message</h2>
            <p className="mt-2 mb-8 text-muted-foreground">
              Planning a full project? The <ArrowLink href="/get-quote">project enquiry form</ArrowLink> collects everything we need for an estimate.
            </p>
            <ContactForm />
          </div>
          <aside className="space-y-8 lg:col-span-5">
            <div className="rounded-2xl border border-border p-7">
              <p className="type-eyebrow text-muted-foreground">What happens next</p>
              <ol className="mt-5 space-y-4">
                {[
                  ["A founder reads your message", "Not an automated sequence or a sales script."],
                  ["Reply within one business day", "Usually with a few clarifying questions."],
                  ["A short call, if useful", "Free and without obligation; NDA available on request."],
                ].map(([title, text], i) => (
                  <li key={title} className="flex gap-4">
                    <span className="type-meta pt-0.5 text-brand">{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="block font-medium">{title}</span>
                      <span className="mt-0.5 block text-[0.9rem] text-muted-foreground">{text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            {schedulingUrl && (
              <div id="schedule" className="scroll-mt-28">
                <SchedulerEmbed url={schedulingUrl} />
              </div>
            )}
            {(email || phone || whatsapp) && (
              <ul className="divide-y divide-border rounded-2xl border border-border">
                {email && (
                  <li>
                    <a href={`mailto:${email}`} className="flex items-center gap-4 p-5 hover:bg-paper-soft">
                      <Mail className="size-5 text-muted-foreground" aria-hidden="true" />
                      <span>
                        <span className="block text-[0.8rem] text-muted-foreground">Email</span>
                        <span className="font-medium">{email}</span>
                      </span>
                    </a>
                  </li>
                )}
                {phone && (
                  <li>
                    <a href={`tel:${phone.replace(/\s+/g, "")}`} className="flex items-center gap-4 p-5 hover:bg-paper-soft">
                      <Phone className="size-5 text-muted-foreground" aria-hidden="true" />
                      <span>
                        <span className="block text-[0.8rem] text-muted-foreground">Phone</span>
                        <span className="font-medium">{phone}</span>
                      </span>
                    </a>
                  </li>
                )}
                {whatsapp && (
                  <li>
                    <a href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-5 hover:bg-paper-soft">
                      <MessageCircle className="size-5 text-muted-foreground" aria-hidden="true" />
                      <span>
                        <span className="block text-[0.8rem] text-muted-foreground">WhatsApp</span>
                        <span className="font-medium">{whatsapp}</span>
                      </span>
                    </a>
                  </li>
                )}
              </ul>
            )}
            <div className="rounded-2xl border border-border p-7">
              <Globe2 className="size-6 text-brand" aria-hidden="true" />
              <p className="type-h4 mt-4">Working internationally</p>
              <p className="mt-2 text-[0.925rem] leading-relaxed text-muted-foreground">{availability}</p>
              <ul className="mt-5 flex flex-wrap gap-1.5">
                {siteConfig.regions.map((r) => (
                  <li key={r} className="rounded-md border border-border px-2 py-1 font-mono text-[0.7rem] text-muted-foreground">
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </Container>
      </Section>
      <FaqSection faqs={faqs} tone="soft" title="Before you get in touch" />
    </>
  );
}
