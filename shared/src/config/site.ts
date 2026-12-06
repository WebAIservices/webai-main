/**
 * Single source of truth for brand and company facts.
 *
 * The brand configuration is used by the site, metadata, structured data,
 * emails and the CMS studio title.
 *
 * Contact details and social links are read from environment variables so
 * nothing is ever invented: an empty value hides the corresponding UI.
 */

function env(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim().length > 0 ? value.trim() : undefined;
}

export type SocialPlatform = "linkedin" | "github" | "x" | "instagram" | "youtube" | "dribbble";

export interface TeamMemberConfig {
  slug: string;
  name: string;
  role: string;
  focus?: string;
  bio?: string;
  responsibilities?: string[];
  /** Path under /public or an absolute URL. Leave undefined to show a monogram. */
  image?: string;
  linkedin?: string;
  github?: string;
}

const socialCandidates: { platform: SocialPlatform; label: string; url: string | undefined }[] = [
  { platform: "linkedin", label: "LinkedIn", url: env("NEXT_PUBLIC_SOCIAL_LINKEDIN") },
  { platform: "github", label: "GitHub", url: env("NEXT_PUBLIC_SOCIAL_GITHUB") },
  { platform: "x", label: "X", url: env("NEXT_PUBLIC_SOCIAL_X") },
  { platform: "instagram", label: "Instagram", url: env("NEXT_PUBLIC_SOCIAL_INSTAGRAM") },
  { platform: "youtube", label: "YouTube", url: env("NEXT_PUBLIC_SOCIAL_YOUTUBE") },
  { platform: "dribbble", label: "Dribbble", url: env("NEXT_PUBLIC_SOCIAL_DRIBBBLE") },
];

const brandName = "WebAIServices";
const officialUrl = "https://webaiservices.com";

export const siteConfig = {
  name: brandName,
  shortName: brandName,
  legalName: env("NEXT_PUBLIC_LEGAL_NAME") ?? brandName,
  tagline: "Software, crafted to last.",
  description:
    `${brandName} is a software development studio building websites, web and mobile applications, SaaS products and practical AI systems for growing businesses worldwide.`,
  officialUrl,
  url: (env("NEXT_PUBLIC_SITE_URL") ?? (process.env.NODE_ENV === "production" ? officialUrl : "http://localhost:3000")).replace(/\/$/, ""),
  locale: "en",
  /** Used in copy such as "a three-person founding team". Keep factual. */
  founded: env("NEXT_PUBLIC_FOUNDED_YEAR"),
  logo: {
    full: "/brand/webaiservices.webp",
    square: "/brand/mark.png",
  },
  brandColors: {
    ink: "#0B1120",
    paper: "#FFFFFF",
    accent: "#2563EB",
    accentSecondary: "#7C3AED",
    text: "#111827",
    textMuted: "#64748B",
  },
  contact: {
    email: env("NEXT_PUBLIC_CONTACT_EMAIL"),
    salesEmail: env("NEXT_PUBLIC_SALES_EMAIL") ?? env("NEXT_PUBLIC_CONTACT_EMAIL"),
    phone: env("NEXT_PUBLIC_CONTACT_PHONE"),
    whatsapp: env("NEXT_PUBLIC_CONTACT_WHATSAPP"),
    /** Calendly, Cal.com or any scheduling page that can be embedded in an iframe. */
    schedulingUrl: env("NEXT_PUBLIC_SCHEDULING_URL"),
    /** Business hours statement shown on the contact page. Keep it true. */
    availability:
      "We work across time zones and schedule calls in your business hours — the US, UK, Europe, the Gulf, Singapore and Australia included.",
    responseTime: "We reply to every enquiry within one business day.",
  },
  social: socialCandidates.filter((s): s is { platform: SocialPlatform; label: string; url: string } => Boolean(s.url)),
  regions: ["United States", "United Kingdom", "Canada", "Australia", "UAE", "Singapore", "Europe"],
  team: [
    {
      slug: "anant",
      name: "Anant",
      role: "Co-founder · Technology",
      focus: "Engineering, architecture and delivery",
      bio: "Anant leads engineering, from technical discovery and architecture to code quality and deployment.",
      responsibilities: [
        "Software development and code quality",
        "Solution architecture and technology selection",
        "Deployment and infrastructure",
        "Technical client discussions",
      ],
      github: "https://github.com/anantq2",
    },
    {
      slug: "utkarsh",
      name: "Utkarsh",
      role: "Co-founder · Partnerships",
      focus: "Client relationships and business development",
      bio: "Utkarsh leads client partnerships, from the first conversation through proposals and ongoing collaboration.",
      responsibilities: [
        "International client acquisition",
        "Business development and proposals",
        "Commercial negotiations",
        "Long-term client relationships",
      ],
    },
    {
      slug: "shubham",
      name: "Shubham",
      role: "Co-founder · Operations",
      focus: "Delivery operations, research and quality",
      bio: "Shubham runs delivery operations, coordinating projects, research and quality checks.",
      responsibilities: [
        "Project coordination",
        "Quality assurance",
        "Market and lead research",
        "Content management and administration",
      ],
    },
    {
      slug: "vinay-anand",
      name: "Vinay Anand",
      role: "Founder · Marketing",
      focus: "Marketing and positioning",
      bio: "Vinay leads marketing and shapes how WebAIServices reaches its audience.",
    },
    {
      slug: "saksham",
      name: "Saksham",
      role: "Co-founder · Product & Technology",
      focus: "Product and technology",
      bio: "Saksham guides product direction and the technical decisions behind it.",
    },
  ] satisfies TeamMemberConfig[],
  seo: {
    titleTemplate: `%s · ${brandName}`,
    defaultTitle: `${brandName} — Software Development Studio`,
    keywords: [
      "software development company",
      "web application development",
      "custom software development",
      "mobile app development",
      "AI development",
      "SaaS development",
    ],
    googleSiteVerification: env("NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION"),
  },
} as const;

export type SiteConfig = typeof siteConfig;

export function absoluteUrl(path = "/"): string {
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}
