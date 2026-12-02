import Link from "next/link";
import { cacheLife } from "next/cache";
import { Mail, Phone } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { SocialIcon } from "@/components/icons";
import { features } from "@agency/shared/config/features";
import { footerNavigation } from "@/config/navigation";
import { siteConfig } from "@agency/shared/config/site";

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

function FooterColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <p className="type-eyebrow mb-5 text-white/55">{title}</p>
      <ul className="space-y-2.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-[0.9rem] text-white/70 transition-colors hover:text-white">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  const { contact, social } = siteConfig;
  return (
    <footer className="surface-ink relative overflow-hidden">
      <div className="container-page pt-20 pb-10">
        <div className="grid gap-12 border-b border-white/10 pb-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link href="/" aria-label={`${siteConfig.name} — home`} className="inline-flex text-white">
              <Logo />
            </Link>
            <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed text-white/60">{siteConfig.description}</p>

            {(contact.email || contact.phone) && (
              <ul className="mt-8 space-y-3">
                {contact.email && (
                  <li>
                    <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-3 text-[0.95rem] text-white/80 hover:text-white">
                      <Mail className="size-4 text-white/40" aria-hidden="true" />
                      {contact.email}
                    </a>
                  </li>
                )}
                {contact.phone && (
                  <li>
                    <a href={`tel:${contact.phone.replace(/\s+/g, "")}`} className="inline-flex items-center gap-3 text-[0.95rem] text-white/80 hover:text-white">
                      <Phone className="size-4 text-white/40" aria-hidden="true" />
                      {contact.phone}
                    </a>
                  </li>
                )}
              </ul>
            )}

            {features.newsletter && (
              <div className="mt-10 max-w-md">
                <p className="font-heading text-[1.05rem] font-medium text-white">Engineering notes, once a month</p>
                <p className="mt-1.5 mb-4 text-[0.875rem] text-white/55">
                  Practical writing on building and scaling software. No spam; unsubscribe any time.
                </p>
                <NewsletterForm source="footer" />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7">
            <FooterColumn title="Services" links={footerNavigation.services} />
            <FooterColumn title="AI Solutions" links={footerNavigation.ai} />
            <FooterColumn title="Technologies" links={footerNavigation.technologies} />
            <FooterColumn title="Industries" links={footerNavigation.industries} />
            <FooterColumn title="Company" links={footerNavigation.company} />
            <div>
              <p className="type-eyebrow mb-5 text-white/55">Start a project</p>
              <ul className="space-y-2.5">
                <li>
                  <Link href="/get-quote" className="text-[0.9rem] text-white/70 hover:text-white">
                    Get a quote
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-[0.9rem] text-white/70 hover:text-white">
                    {contact.schedulingUrl ? "Book a call" : "Contact us"}
                  </Link>
                </li>
                <li>
                  <Link href="/engagement-models" className="text-[0.9rem] text-white/70 hover:text-white">
                    How we engage
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6 pt-8 text-[0.825rem] text-white/60 md:flex-row md:items-center md:justify-between">
          <p>
            © <CopyrightYear /> {siteConfig.legalName}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {footerNavigation.legal.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          {social.length > 0 && (
            <ul className="flex gap-2">
              {social.map((s) => (
                <li key={s.platform}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="grid size-9 place-items-center rounded-md border border-white/10 text-white/60 transition-colors hover:border-white/25 hover:text-white"
                  >
                    <SocialIcon platform={s.platform} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
