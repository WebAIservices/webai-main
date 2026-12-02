import { siteConfig } from "@agency/shared/config/site";

/*
 * NOTE: These documents are templates that describe the site's actual data
 * processing. They must be reviewed by qualified legal counsel before launch.
 * This note is intentionally kept out of the rendered text.
 */

export interface LegalPage {
  slug: "privacy-policy" | "terms-and-conditions" | "cookie-policy";
  title: string;
  summary: string;
  updatedAt: string;
  body: string;
}

const brand = siteConfig.name;

const privacy = `This policy explains what personal data ${brand} ("we", "us") collects through this website, why we collect it, how long we keep it and what rights you have. It applies to visitors, people who contact us, prospective clients and job applicants.

## Who is responsible for your data

${brand} is the controller of the personal data described in this policy. You can reach us about privacy matters using the contact details on our Contact page.

## What we collect

### Information you give us

- **Quote and project enquiries:** your name, business email, company, phone number, country, website address, the services you are interested in, budget range, timeline, project description and preferred contact method.
- **Contact form messages:** your name, email, company (optional), enquiry category and message.
- **Newsletter sign-ups:** your email address and the date you subscribed.
- **Job applications:** your name, email, phone number (optional), links you share such as a portfolio or LinkedIn profile, your cover note and any CV you upload.

### Information collected automatically

- **Security and spam protection:** when you submit a form, Cloudflare Turnstile checks that the submission comes from a person. We also process your IP address to limit repeated submissions.
- **Analytics (only with consent):** if you accept analytics cookies, Google Analytics collects information about pages visited, approximate location, device and browser.
- **Error monitoring:** if something breaks, Sentry receives technical details such as the page, browser and error message. We configure it to avoid collecting form contents.

## Why we use your data and our lawful basis

- **Responding to enquiries and preparing proposals.** Lawful basis: steps taken at your request before entering into a contract, and our legitimate interest in responding to business enquiries.
- **Managing our relationship with prospective and existing clients** in our internal CRM, including follow-ups and meeting notes. Lawful basis: legitimate interests and, where applicable, contract.
- **Sending the newsletter.** Lawful basis: your consent, which you can withdraw at any time using the unsubscribe link.
- **Assessing job applications.** Lawful basis: steps taken at your request before entering into a contract, and our legitimate interest in recruiting.
- **Keeping the website secure** and preventing spam and abuse. Lawful basis: legitimate interests.
- **Understanding how the website is used.** Lawful basis: your consent.

We do not sell your personal data and we do not use it for automated decisions that have legal or similarly significant effects on you.

## Who we share it with

We use the following service providers, who process data on our behalf under contract:

- **Supabase** — database hosting for enquiries, CRM records, newsletter subscriptions and job applications.
- **Vercel** — website hosting.
- **Resend** — sending confirmation and notification emails.
- **Cloudflare** — Turnstile spam protection.
- **Sanity** — content management for the website (it does not store your form submissions).
- **Sentry** — error monitoring.
- **Google** — Google Analytics, only if you consent.
- **A meeting scheduler such as Calendly** — only if you choose to book a call; the scheduler loads only when you ask for it and its own privacy policy applies.

We may also disclose data where required by law or to protect our legal rights.

## International transfers

Our team and some of our providers operate outside the UK and the European Economic Area. Where personal data is transferred internationally, we rely on appropriate safeguards such as the European Commission's Standard Contractual Clauses, the UK International Data Transfer Addendum, or an adequacy decision, as offered by each provider.

## How long we keep it

- **Enquiries and CRM records:** for as long as needed to manage the enquiry or relationship, and generally no longer than three years after our last contact unless we have an ongoing contract.
- **Client and contract records:** for the period required by tax and accounting law.
- **Newsletter subscriptions:** until you unsubscribe.
- **Job applications:** up to twelve months after the role is filled, unless you agree to a longer period.
- **Analytics data:** according to the retention period configured in Google Analytics, no longer than fourteen months.

## Your rights

Depending on where you live, including under the GDPR and UK GDPR, you have the right to:

- access the personal data we hold about you;
- have inaccurate data corrected;
- have your data deleted;
- restrict or object to certain processing, including processing based on legitimate interests;
- receive your data in a portable format;
- withdraw consent at any time, without affecting processing that has already happened.

To exercise any of these rights, contact us using the details on our Contact page. We will respond within one month. You also have the right to complain to your local data protection authority, such as the Information Commissioner's Office in the UK.

## Children

This website is intended for businesses and is not directed at children. We do not knowingly collect data from anyone under 16.

## Security

We protect personal data with access controls, role-based permissions for our team, encryption in transit and audit logging of sensitive changes. No system is perfectly secure, but we work to keep risks low and respond promptly to any incident.

## Changes to this policy

We may update this policy when our services or legal requirements change. The date at the top of the page shows when it was last updated.`;

const terms = `These terms govern your use of the ${brand} website. By using the website you agree to them. Separate written agreements govern any services we provide to clients.

## About this website

This website provides information about ${brand}, our services and our work, and lets you contact us, request a quote, subscribe to updates and apply for jobs.

## Using the website

You agree not to:

- use the website in a way that breaks any law or regulation;
- attempt to gain unauthorized access to the website, its servers or connected systems, including the internal areas used by our team;
- submit spam, automated submissions or content that is false, offensive or infringes anyone's rights;
- interfere with the website's security features, including spam protection and rate limits.

## Information on the website

We work to keep the content accurate, but it is provided for general information and may change without notice. Nothing on the website is a binding offer. Proposals, prices and timelines become binding only when set out in a written agreement signed by both parties.

## Quotes and enquiries

Submitting a quote request or enquiry does not create a contract. Any estimate we provide in response is based on the information you share and our assumptions at the time.

## Intellectual property

The website's design, text, graphics, logos and code belong to ${brand} or our licensors. You may view and share pages for personal or internal business use, but you may not copy, reproduce or reuse the content for commercial purposes without our written permission.

Project descriptions on the website may link to third-party repositories and live demonstrations. Those are governed by their own licenses and terms.

## Links to other websites

The website links to external sites such as code repositories, live project demos and service providers. We are not responsible for their content or practices.

## Availability

We aim to keep the website available but do not guarantee uninterrupted access. We may change, suspend or withdraw any part of it.

## Limitation of liability

To the extent permitted by law, we are not liable for any loss arising from your use of the website or reliance on its content. Nothing in these terms limits liability that cannot be limited by law.

## Privacy

Our Privacy Policy explains how we handle personal data submitted through the website.

## Changes

We may update these terms from time to time. The date at the top of the page shows when they were last updated. Continued use of the website after a change means you accept the updated terms.

## Contact

Questions about these terms can be sent using the details on our Contact page.`;

const cookies = `This policy explains how ${brand} uses cookies and similar technologies on this website.

## What cookies are

Cookies are small text files stored on your device by your browser. Similar technologies, such as local storage, work in a comparable way. We refer to all of them as "cookies" here.

## Cookies we use

### Strictly necessary

These are needed for the website to work and cannot be switched off. They do not require consent.

- **Cookie preference:** remembers whether you accepted or declined analytics cookies.
- **Spam protection:** Cloudflare Turnstile may set or read data needed to check that a form submission comes from a person.
- **Team sign-in:** members of our team who sign in to internal tools receive authentication cookies. Visitors do not.
- **Content preview:** our content editors may receive a preview cookie when reviewing unpublished content.

### Analytics (only with your consent)

If you accept analytics cookies, we load Google Analytics, which sets cookies such as \`_ga\` to distinguish visitors and understand how the website is used. These cookies are not set unless you opt in.

### Third-party embeds

If you choose to book a call, an embedded scheduler such as Calendly loads and may set its own cookies. The scheduler only loads after you ask for it.

## Managing your choices

You can accept or decline analytics cookies in the banner shown on your first visit, and change your choice at any time using the "Cookie settings" link in the website footer. You can also delete or block cookies in your browser settings; blocking strictly necessary cookies may stop parts of the website from working.

## Changes

We will update this policy if we change the cookies we use. The date at the top of the page shows when it was last updated.

## Contact

Questions about cookies can be sent using the details on our Contact page.`;

export const legalPages: LegalPage[] = [
  {
    slug: "privacy-policy",
    title: "Privacy Policy",
    summary: `How ${brand} collects, uses and protects personal data submitted through this website, and the rights you have.`,
    updatedAt: "2026-11-20",
    body: privacy,
  },
  {
    slug: "terms-and-conditions",
    title: "Terms and Conditions",
    summary: `The terms that govern your use of the ${brand} website.`,
    updatedAt: "2026-11-20",
    body: terms,
  },
  {
    slug: "cookie-policy",
    title: "Cookie Policy",
    summary: `Which cookies the ${brand} website uses, why, and how to manage your choices.`,
    updatedAt: "2026-11-20",
    body: cookies,
  },
];

export function getLegalPage(slug: string): LegalPage | undefined {
  return legalPages.find((p) => p.slug === slug);
}
