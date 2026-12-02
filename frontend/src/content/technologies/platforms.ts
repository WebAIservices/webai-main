import type { Technology } from "@/types/content";

export const platformTechnologies: Technology[] = [
  {
    slug: "wordpress",
    name: "WordPress",
    category: "platforms",
    summary: "The most widely used CMS, ideal when your team needs to publish content independently.",
    website: "https://wordpress.org",
    hero: {
      headline: "WordPress sites that stay fast, secure and easy to edit",
      intro: "We build custom WordPress themes without page-builder bloat, so your team edits content easily and the site stays quick.",
    },
    overview: [
      "WordPress powers a large share of the web. Its editor lets non-technical teams publish pages and posts, and its plugin ecosystem covers forms, SEO, multilingual content and more.",
      "The common problems are heavy page builders, too many plugins and missed updates, which make sites slow and vulnerable. A custom block-based theme with a small, vetted plugin set avoids most of them.",
    ],
    whyBusinesses: [
      { title: "Editorial independence", description: "Marketing teams publish without waiting for developers." },
      { title: "Familiar interface", description: "Many staff and freelancers already know it." },
      { title: "Ecosystem", description: "Mature plugins for SEO, forms and multilingual sites." },
    ],
    capabilities: [
      "Custom block themes built for your design",
      "Custom Gutenberg blocks for structured content",
      "Speed and Core Web Vitals optimization",
      "Security hardening, updates and backups",
      "Headless WordPress with a Next.js frontend",
    ],
    useCases: [
      { title: "Company website", description: "Service pages, blog and case studies edited by your team." },
      { title: "Slow site rescue", description: "Replacing a page builder theme to fix loading times." },
      { title: "Headless content hub", description: "WordPress as the editor, Next.js as the fast frontend." },
    ],
    advantages: [
      { title: "Low editing barrier", description: "Intuitive block editor for content teams." },
      { title: "Extensibility", description: "Custom post types and fields model any content." },
      { title: "Hosting choice", description: "Runs on most hosting providers." },
    ],
    considerations: [
      "For complex applications or highly custom logic, a framework like Next.js or Django is a better base.",
      "Plugin-heavy sites need ongoing maintenance to stay secure.",
    ],
    related: ["woocommerce", "mysql", "html-css", "nextjs"],
    services: ["web-development", "website-maintenance-support", "seo-performance-optimization"],
    seo: {
      title: "WordPress Development Services",
      description: "Custom WordPress development: block themes without page-builder bloat, custom blocks, speed optimization, security hardening and headless setups.",
    },
  },
  {
    slug: "shopify",
    name: "Shopify",
    category: "platforms",
    summary: "A hosted commerce platform that handles checkout, payments and operations so you can focus on selling.",
    website: "https://www.shopify.com",
    hero: {
      headline: "Shopify stores built around your brand and operations",
      intro: "We build custom Shopify themes and integrations that keep checkout reliable and the storefront distinctive.",
    },
    overview: [
      "Shopify is a hosted e-commerce platform covering catalog, checkout, payments, taxes and order management. Hosting, security and PCI compliance for checkout are handled by Shopify.",
      "Storefronts are customized with Liquid themes and Online Store 2.0 sections, or built headless with the Storefront API. Apps and the Admin API connect inventory, ERP and fulfillment systems.",
    ],
    whyBusinesses: [
      { title: "Reliable checkout", description: "A proven, hosted checkout with many payment methods." },
      { title: "Low operational burden", description: "No servers, patches or PCI scope to manage yourself." },
      { title: "Fast launch", description: "Core commerce features exist on day one." },
    ],
    capabilities: [
      "Custom Online Store 2.0 themes",
      "Headless storefronts with the Storefront API",
      "Custom apps and Admin API integrations",
      "Migrations from WooCommerce and other platforms",
      "Store speed and conversion-focused UX improvements",
    ],
    useCases: [
      { title: "Brand storefront", description: "A distinctive theme with editable sections for merchandising." },
      { title: "Inventory sync", description: "Connecting Shopify to a warehouse or ERP system." },
      { title: "Platform migration", description: "Moving products, customers and orders from another store." },
    ],
    advantages: [
      { title: "Hosted and secure", description: "Infrastructure and checkout security handled for you." },
      { title: "App ecosystem", description: "Extensions for reviews, subscriptions and marketing." },
      { title: "Multi-channel", description: "Sell online, in person and on marketplaces." },
    ],
    considerations: [
      "Transaction fees and app subscriptions add up; total cost should be compared with alternatives.",
      "Highly unusual checkout or pricing logic may be constrained by the platform.",
    ],
    related: ["woocommerce", "nextjs", "javascript"],
    services: ["ecommerce-development", "web-development", "api-development-integration"],
    seo: {
      title: "Shopify Development Services",
      description: "Shopify development: custom Online Store 2.0 themes, headless storefronts, Admin API integrations and migrations built around your brand and operations.",
    },
  },
  {
    slug: "woocommerce",
    name: "WooCommerce",
    category: "platforms",
    summary: "Open-source e-commerce on WordPress, giving full ownership of your store and data.",
    website: "https://woocommerce.com",
    hero: {
      headline: "WooCommerce stores you own and control",
      intro: "For businesses that want commerce inside WordPress and full ownership of their data, we build and tune WooCommerce stores.",
    },
    overview: [
      "WooCommerce is a free, open-source plugin that turns WordPress into an online store. Because it is self-hosted, you control the code, data and hosting, and can extend it without platform restrictions.",
      "That control comes with responsibility: performance, security and updates are yours to manage. A well-built WooCommerce store needs good hosting, a lean plugin set and database care.",
    ],
    whyBusinesses: [
      { title: "Full ownership", description: "No platform lock-in; your data and code are yours." },
      { title: "Content and commerce together", description: "Blog, pages and store in one WordPress site." },
      { title: "Customizable", description: "Any checkout, pricing or product logic can be built." },
    ],
    capabilities: [
      "Custom WooCommerce themes and checkout flows",
      "Payment gateway and shipping integrations",
      "Performance tuning for large catalogs",
      "Custom product types and pricing rules",
      "Security hardening and update management",
    ],
    useCases: [
      { title: "Content-led store", description: "Products sold alongside guides and articles." },
      { title: "B2B pricing", description: "Customer-specific pricing and bulk ordering." },
      { title: "Store speed-up", description: "Fixing slow admin and checkout on a growing store." },
    ],
    advantages: [
      { title: "No platform fees", description: "Pay for hosting and extensions, not transaction percentages." },
      { title: "Flexibility", description: "Hooks and filters allow deep customization." },
      { title: "Large ecosystem", description: "Extensions for most commerce needs." },
    ],
    considerations: [
      "Requires active maintenance; Shopify may suit teams that want less operational work.",
      "Very large catalogs need careful hosting and database optimization.",
    ],
    related: ["wordpress", "mysql", "shopify"],
    services: ["ecommerce-development", "website-maintenance-support"],
    seo: {
      title: "WooCommerce Development Services",
      description: "WooCommerce development: custom stores, checkout flows, payment and shipping integrations, performance tuning and security for e-commerce you fully own.",
    },
  },
  {
    slug: "supabase",
    name: "Supabase",
    category: "platforms",
    summary: "An open-source backend platform on PostgreSQL with auth, storage, real-time and row-level security.",
    website: "https://supabase.com",
    hero: {
      headline: "Supabase backends with security enforced in the database",
      intro: "We use Supabase to give products a real PostgreSQL backend, authentication and storage quickly, with row-level security doing the heavy lifting.",
    },
    overview: [
      "Supabase is a backend platform built on PostgreSQL. It provides a managed database, authentication, file storage, real-time subscriptions, edge functions and auto-generated APIs.",
      "Access control is enforced with PostgreSQL row-level security policies, so data rules live in the database rather than only in application code. Because it is standard Postgres, data is portable and migrations are ordinary SQL.",
    ],
    whyBusinesses: [
      { title: "Fast to production", description: "Auth, database and storage ready without building a backend from scratch." },
      { title: "No lock-in", description: "Standard PostgreSQL; data can be moved." },
      { title: "Security in the data layer", description: "Row-level security protects data even if app code has a bug." },
    ],
    capabilities: [
      "Database schema design with migrations",
      "Row-level security policies for roles and tenants",
      "Authentication with invitations, magic links and OAuth",
      "Storage buckets with access policies",
      "Real-time features and database functions",
      "Server-side rendering integration with Next.js",
    ],
    useCases: [
      { title: "Internal CRM", description: "Role-based access to leads, clients and payments enforced in Postgres." },
      { title: "SaaS MVP", description: "Auth, multi-tenant data and file uploads launched quickly." },
      { title: "Client portal", description: "Customers see only their own projects and documents." },
    ],
    advantages: [
      { title: "Postgres underneath", description: "Full SQL, extensions and transactions." },
      { title: "Integrated auth", description: "User identity available directly in security policies." },
      { title: "Open source", description: "Can be self-hosted if requirements change." },
    ],
    considerations: [
      "Complex business workflows may still need a dedicated backend service.",
      "Row-level security must be tested carefully; a missing policy can block or expose data.",
    ],
    related: ["postgresql", "nextjs", "typescript", "vercel"],
    services: ["saas-development", "mvp-development", "web-application-development"],
    seo: {
      title: "Supabase Development Services",
      description: "Supabase development with PostgreSQL schemas, row-level security, authentication, storage and Next.js integration for secure products shipped quickly.",
    },
  },
];
