import {
  industryIndex,
  projectCategories,
  serviceGroups,
  serviceIndex,
  technologyCategories,
  technologyIndex,
} from "@agency/shared/content/taxonomy";

export interface NavLink {
  label: string;
  href: string;
  description?: string;
  icon?: string;
}

export interface NavGroup {
  title: string;
  description?: string;
  links: NavLink[];
}

export interface NavMenu {
  id: "services" | "technologies" | "industries" | "portfolio" | "company";
  label: string;
  href: string;
  /** Index link shown at the bottom of the menu panel. */
  overview: NavLink;
  groups: NavGroup[];
}

export const servicesMenu: NavMenu = {
  id: "services",
  label: "Services",
  href: "/services",
  overview: { label: "All services", href: "/services" },
  groups: serviceGroups.map((group) => ({
    title: group.title,
    description: group.description,
    links: serviceIndex
      .filter((s) => s.group === group.id)
      .map((s) => ({ label: s.title, href: `/services/${s.slug}`, icon: s.icon })),
  })),
};

export const technologiesMenu: NavMenu = {
  id: "technologies",
  label: "Technologies",
  href: "/technologies",
  overview: { label: "Full technology stack", href: "/technologies" },
  groups: technologyCategories.map((category) => ({
    title: category.title,
    links: technologyIndex
      .filter((t) => t.category === category.id)
      .map((t) => ({ label: t.name, href: `/technologies/${t.slug}` })),
  })),
};

export const industriesMenu: NavMenu = {
  id: "industries",
  label: "Industries",
  href: "/industries",
  overview: { label: "All industries", href: "/industries" },
  groups: [
    {
      title: "Industries",
      links: industryIndex.map((i) => ({ label: i.name, href: `/industries/${i.slug}`, icon: i.icon })),
    },
  ],
};

export const portfolioMenu: NavMenu = {
  id: "portfolio",
  label: "Portfolio",
  href: "/portfolio",
  overview: { label: "All projects", href: "/portfolio" },
  groups: [
    {
      title: "Browse",
      links: [
        { label: "All Projects", href: "/portfolio" },
        ...projectCategories
          .filter((c) => c.slug !== "custom-software")
          .map((c) => ({ label: c.title, href: `/portfolio/category/${c.slug}` })),
        { label: "Case Studies", href: "/portfolio/case-studies" },
      ],
    },
  ],
};

export const companyMenu: NavMenu = {
  id: "company",
  label: "Company",
  href: "/about",
  overview: { label: "About the studio", href: "/about" },
  groups: [
    {
      title: "Company",
      links: [
        { label: "About Us", href: "/about", description: "Who we are and how we work" },
        { label: "Our Team", href: "/team", description: "The three founders behind the studio" },
        { label: "Mission & Vision", href: "/mission-and-vision", description: "What we are building towards" },
        { label: "Our Methodology", href: "/methodology", description: "Seven phases from discovery to support" },
        { label: "Why Choose Us", href: "/why-choose-us", description: "What you can hold us to" },
        { label: "Engagement Models", href: "/engagement-models", description: "Fixed price, T&M or a dedicated team" },
        { label: "Careers", href: "/careers", description: "Open roles and how we hire" },
        { label: "Contact Us", href: "/contact", description: "Talk to the people who will build it" },
      ],
    },
  ],
};

export const megaMenus: NavMenu[] = [servicesMenu, technologiesMenu, industriesMenu, portfolioMenu, companyMenu];

export const primaryLinks: NavLink[] = [
  { label: "Careers", href: "/careers" },
  { label: "Blog", href: "/blog" },
];

export const quoteCta: NavLink = { label: "Get a Quote", href: "/get-quote" };

export const footerNavigation = {
  services: serviceIndex.filter((s) => s.group !== "ai").slice(0, 8).map((s) => ({ label: s.title, href: `/services/${s.slug}` })),
  ai: serviceIndex.filter((s) => s.group === "ai").map((s) => ({ label: s.title, href: `/services/${s.slug}` })),
  technologies: [
    "react",
    "nextjs",
    "nodejs",
    "python",
    "react-native",
    "postgresql",
    "aws",
    "large-language-models",
  ].map((slug) => {
    const t = technologyIndex.find((x) => x.slug === slug)!;
    return { label: t.name, href: `/technologies/${t.slug}` };
  }),
  industries: industryIndex.slice(0, 8).map((i) => ({ label: i.name, href: `/industries/${i.slug}` })),
  company: [
    { label: "About Us", href: "/about" },
    { label: "Our Team", href: "/team" },
    { label: "Methodology", href: "/methodology" },
    { label: "Engagement Models", href: "/engagement-models" },
    { label: "Portfolio", href: "/portfolio" },
    { label: "Blog", href: "/blog" },
    { label: "Careers", href: "/careers" },
    { label: "Contact", href: "/contact" },
  ],
  legal: [
    { label: "Privacy Policy", href: "/legal/privacy-policy" },
    { label: "Terms & Conditions", href: "/legal/terms-and-conditions" },
    { label: "Cookie Policy", href: "/legal/cookie-policy" },
  ],
};
