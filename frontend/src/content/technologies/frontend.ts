import type { Technology } from "@/types/content";

export const frontendTechnologies: Technology[] = [
  {
    slug: "react",
    name: "React",
    category: "frontend",
    summary: "The component library behind most modern web interfaces, from marketing sites to complex dashboards.",
    website: "https://react.dev",
    hero: {
      headline: "React interfaces that stay fast and maintainable as they grow",
      intro: "We build React applications with clear component boundaries, predictable state and accessibility built in from the first screen.",
    },
    overview: [
      "React is a JavaScript library for building user interfaces out of reusable components. Each component describes what the screen should look like for a given state, and React updates the page efficiently when that state changes.",
      "React itself only handles the view layer, so real products pair it with a framework such as Next.js for routing and rendering, or with Vite for single-page apps. Modern React includes Server Components, which let parts of the interface render on the server and send less JavaScript to the browser.",
    ],
    whyBusinesses: [
      { title: "Large hiring pool", description: "React is the most widely used UI library, so future developers can pick up your codebase without retraining." },
      { title: "Reusable building blocks", description: "A component library built once can be reused across your website, web app and admin tools, keeping design consistent." },
      { title: "Mature ecosystem", description: "Well-maintained libraries exist for forms, data fetching, charts, tables and accessibility, which shortens delivery time." },
    ],
    capabilities: [
      "Single-page applications and customer portals",
      "Design systems and shared component libraries",
      "Data-heavy dashboards with tables, filters and charts",
      "Migrating legacy jQuery or AngularJS front ends to React",
      "Accessibility reviews and fixes against WCAG 2.2",
      "Performance profiling and render optimization",
    ],
    useCases: [
      { title: "Internal operations dashboard", description: "A single interface for orders, customers and reports that replaces several spreadsheets." },
      { title: "Customer self-service portal", description: "Account management, invoices and support tickets behind secure sign-in." },
      { title: "Interactive product configurator", description: "Live pricing and previews that update as a customer changes options." },
    ],
    advantages: [
      { title: "Declarative UI", description: "Screens are described as a function of state, which makes behavior easier to reason about and test." },
      { title: "Server Components", description: "Rendering on the server reduces the JavaScript shipped to users and improves load times." },
      { title: "Strong tooling", description: "TypeScript support, React DevTools and testing libraries make large codebases manageable." },
    ],
    considerations: [
      "For a mostly static brochure site with no interactivity, a framework that ships less JavaScript (or plain HTML) can be simpler.",
      "React alone is not a full framework; routing, data loading and SEO need a framework like Next.js or careful setup.",
    ],
    related: ["nextjs", "typescript", "tailwind-css", "react-native"],
    services: ["web-application-development", "saas-development", "ui-ux-design", "custom-software-development"],
    seo: {
      title: "React Development Services",
      description: "React development for dashboards, portals and SaaS products: reusable components, accessible interfaces and fast rendering built for long-term maintenance.",
    },
  },
  {
    slug: "nextjs",
    name: "Next.js",
    category: "frontend",
    summary: "A React framework for websites and web apps that need strong SEO, fast loads and server-side logic in one codebase.",
    website: "https://nextjs.org",
    hero: {
      headline: "Next.js builds that rank well, load fast and scale cleanly",
      intro: "We use Next.js for marketing sites, content platforms and full-stack products where search visibility and performance matter.",
    },
    overview: [
      "Next.js is a framework built on React that adds routing, server rendering, static generation, image optimization and API endpoints. Pages can be pre-built at deploy time, regenerated on a schedule or on demand, or rendered per request, chosen page by page.",
      "With the App Router, Next.js uses React Server Components by default, so data fetching happens on the server and only interactive parts ship JavaScript. Route handlers and server actions let one codebase cover both the interface and its backend logic.",
    ],
    whyBusinesses: [
      { title: "Search visibility", description: "Pages arrive as complete HTML with metadata and structured data, which search engines index reliably." },
      { title: "Fast first load", description: "Static generation and automatic image optimization help meet Core Web Vitals targets." },
      { title: "One codebase", description: "Marketing pages, logged-in app and API endpoints can live together, which reduces infrastructure and handoffs." },
    ],
    capabilities: [
      "SEO-focused marketing and content websites",
      "Headless CMS integrations (Sanity, Contentful, WordPress)",
      "Full-stack SaaS applications with authentication",
      "Incremental static regeneration and on-demand revalidation",
      "Dynamic Open Graph images, sitemaps and JSON-LD",
      "Migrations from Pages Router or other frameworks to the App Router",
    ],
    useCases: [
      { title: "Content-led company website", description: "Hundreds of service and article pages managed in a CMS, pre-rendered for speed." },
      { title: "E-commerce storefront", description: "A headless storefront with fast product pages and server-side cart logic." },
      { title: "SaaS product with marketing site", description: "Public pages and the logged-in app shipped from one repository." },
    ],
    advantages: [
      { title: "Flexible rendering", description: "Static, incrementally regenerated and dynamic pages can coexist in one app." },
      { title: "Built-in optimization", description: "Image, font and script optimization are handled by the framework." },
      { title: "Deployment options", description: "Runs on Vercel, in Docker containers or on Node.js servers you control." },
    ],
    considerations: [
      "Frequent framework changes mean upgrades need planning; we budget time for them.",
      "For a pure single-page app behind a login with no SEO needs, React with Vite is lighter.",
    ],
    related: ["react", "typescript", "vercel", "tailwind-css"],
    services: ["web-development", "web-application-development", "saas-development", "seo-performance-optimization"],
    seo: {
      title: "Next.js Development Company",
      description: "Next.js websites and web apps with server rendering, static generation and built-in optimization for strong SEO, fast loading and clean scaling.",
    },
  },
  {
    slug: "typescript",
    name: "TypeScript",
    category: "frontend",
    summary: "JavaScript with static types, so errors surface while coding instead of in production.",
    website: "https://www.typescriptlang.org",
    hero: {
      headline: "TypeScript codebases your next developer can trust",
      intro: "We write TypeScript in strict mode across frontend and backend so data shapes are checked end to end.",
    },
    overview: [
      "TypeScript adds a type system to JavaScript. Developers describe the shape of data, such as an order or a user, and the compiler flags code that uses it incorrectly before the software runs.",
      "It compiles to plain JavaScript, so it runs anywhere JavaScript does: browsers, Node.js, mobile apps with React Native and serverless functions. Shared types between frontend and backend keep both sides in agreement.",
    ],
    whyBusinesses: [
      { title: "Fewer production bugs", description: "A whole class of errors, such as missing fields or wrong data types, is caught during development." },
      { title: "Safer changes", description: "When a data model changes, the compiler lists every place that needs updating." },
      { title: "Easier handover", description: "Types act as living documentation for anyone who maintains the code later." },
    ],
    capabilities: [
      "Strict-mode TypeScript applications from day one",
      "Shared types and validation schemas (Zod) between client and server",
      "Typed API clients generated from OpenAPI or database schemas",
      "Incremental migration of JavaScript codebases to TypeScript",
      "Type-safe database access and query builders",
    ],
    useCases: [
      { title: "Growing SaaS codebase", description: "Multiple developers changing shared models without breaking each other's work." },
      { title: "JavaScript legacy cleanup", description: "Gradual conversion of an untyped project, file by file, without a rewrite." },
      { title: "API contract enforcement", description: "Frontend and backend compiled against the same request and response types." },
    ],
    advantages: [
      { title: "Editor support", description: "Autocomplete and inline errors speed up development and reduce lookups." },
      { title: "Gradual adoption", description: "Existing JavaScript keeps working while types are added." },
      { title: "Refactoring confidence", description: "Renames and structural changes are checked across the codebase." },
    ],
    considerations: [
      "For a tiny one-off script, the setup cost of types may not pay off.",
      "Types check structure at compile time only; external input still needs runtime validation.",
    ],
    related: ["javascript", "react", "nodejs", "nestjs"],
    services: ["custom-software-development", "web-application-development", "api-development-integration", "saas-development"],
    seo: {
      title: "TypeScript Development Services",
      description: "Strict TypeScript across frontend and backend: shared types, runtime validation and safer refactoring for software your future team can maintain.",
    },
  },
  {
    slug: "javascript",
    name: "JavaScript",
    category: "frontend",
    summary: "The language of the web, running in every browser and on servers through Node.js.",
    website: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
    hero: {
      headline: "JavaScript engineering beyond the framework",
      intro: "We write modern, standards-based JavaScript and fix the performance and reliability problems that frameworks alone don't solve.",
    },
    overview: [
      "JavaScript is the only programming language that runs natively in web browsers, which makes it the foundation of every interactive website. Through Node.js it also runs on servers, so one language can cover the whole stack.",
      "Modern JavaScript (ES modules, async/await, native fetch) is far more capable than older versions. Many sites still carry legacy scripts, such as jQuery plugins and global variables, that slow pages down and make changes risky.",
    ],
    whyBusinesses: [
      { title: "Universal runtime", description: "Runs in every browser without installs and powers both client and server code." },
      { title: "Huge ecosystem", description: "The npm registry offers packages for almost any task, saving build time." },
      { title: "Incremental improvement", description: "Existing sites can be improved step by step without a full rebuild." },
    ],
    capabilities: [
      "Interactive features for existing websites without a framework rewrite",
      "Performance audits of script loading and main-thread work",
      "Removing legacy dependencies such as jQuery",
      "Browser extensions and embeddable widgets",
      "Third-party script governance (analytics, tags, chat)",
    ],
    useCases: [
      { title: "Speeding up a slow site", description: "Deferring, splitting and removing scripts that block the page from loading." },
      { title: "Embeddable widget", description: "A booking or quote widget that partners can paste into their own sites." },
      { title: "Legacy modernization", description: "Replacing old plugins with small, maintainable modules." },
    ],
    advantages: [
      { title: "No compile step required", description: "Small enhancements can ship directly to the browser." },
      { title: "Standards-based", description: "Web platform APIs evolve carefully and stay backward compatible." },
      { title: "Full-stack reach", description: "The same language covers browser, server and build tooling." },
    ],
    considerations: [
      "For applications that will grow beyond a few thousand lines, we recommend TypeScript for safer maintenance.",
      "Heavy client-side JavaScript hurts performance on low-end mobile devices; server rendering is often better.",
    ],
    related: ["typescript", "nodejs", "react", "html-css"],
    services: ["web-development", "seo-performance-optimization", "website-maintenance-support"],
    seo: {
      title: "JavaScript Development Services",
      description: "Modern JavaScript development: interactive features, performance fixes, legacy script cleanup and embeddable widgets for faster, more reliable websites.",
    },
  },
  {
    slug: "tailwind-css",
    name: "Tailwind CSS",
    category: "frontend",
    summary: "A utility-first CSS framework for building consistent, custom designs without bloated stylesheets.",
    website: "https://tailwindcss.com",
    hero: {
      headline: "Custom interfaces built on a consistent Tailwind design system",
      intro: "We turn your design tokens into a Tailwind theme so every screen uses the same spacing, color and type rules.",
    },
    overview: [
      "Tailwind CSS provides small utility classes, such as spacing, color and layout, that are combined directly in markup. Instead of writing a new stylesheet for every component, developers compose designs from a shared set of tokens.",
      "Tailwind generates only the CSS a project actually uses, so production stylesheets stay small. Recent versions configure the theme in CSS with variables, which makes design tokens easy to share with other tools.",
    ],
    whyBusinesses: [
      { title: "Design consistency", description: "A fixed scale for spacing, color and type keeps screens visually coherent as the product grows." },
      { title: "Faster UI delivery", description: "Developers style components without switching files or inventing new class names." },
      { title: "Small CSS output", description: "Unused styles are never shipped, which helps page speed." },
    ],
    capabilities: [
      "Translating Figma design tokens into a Tailwind theme",
      "Component libraries with shadcn/ui and Radix primitives",
      "Responsive layouts tested across phone, tablet and desktop",
      "Dark mode and multi-brand theming",
      "Refactoring large legacy stylesheets",
    ],
    useCases: [
      { title: "Design system rollout", description: "One token set shared by the marketing site and the product." },
      { title: "White-label product", description: "Theme variables switched per customer without duplicating components." },
      { title: "CSS cleanup", description: "Replacing thousands of lines of conflicting CSS with predictable utilities." },
    ],
    advantages: [
      { title: "No naming overhead", description: "Styles live next to markup, so there is no hunt for which class controls what." },
      { title: "Constraint-based design", description: "Predefined scales discourage one-off values that make interfaces look inconsistent." },
      { title: "Framework-agnostic", description: "Works with React, Vue, server templates and plain HTML." },
    ],
    considerations: [
      "Markup can look dense; we extract repeated patterns into components to keep it readable.",
      "Teams with a mature CSS methodology and existing stylesheets may not benefit from switching.",
    ],
    related: ["react", "nextjs", "html-css"],
    services: ["ui-ux-design", "web-development", "web-application-development"],
    seo: {
      title: "Tailwind CSS Development",
      description: "Tailwind CSS development for custom, consistent interfaces: design tokens, component libraries, responsive layouts and lean stylesheets that load fast.",
    },
  },
  {
    slug: "html-css",
    name: "HTML & CSS",
    category: "frontend",
    summary: "Semantic, accessible markup and modern CSS: the foundation every fast, inclusive website is built on.",
    website: "https://developer.mozilla.org/en-US/docs/Web/HTML",
    hero: {
      headline: "Well-built HTML and CSS: accessible, fast and easy to maintain",
      intro: "Good markup is invisible when it works. We write semantic HTML and modern CSS that screen readers, search engines and browsers all understand.",
    },
    overview: [
      "HTML defines the structure and meaning of a page: headings, navigation, forms and content. CSS controls layout and presentation. Every website, whatever framework it uses, ends up as HTML and CSS in the browser.",
      "Modern CSS (grid, flexbox, container queries, custom properties and fluid typography) handles layouts that once required JavaScript. Semantic HTML gives assistive technology and search engines the information they need without extra effort.",
    ],
    whyBusinesses: [
      { title: "Accessibility", description: "Correct semantics are the basis of WCAG compliance and of reaching every customer." },
      { title: "SEO foundations", description: "Clear heading structure and meaningful markup help search engines understand your content." },
      { title: "Performance", description: "Layouts done in CSS rather than scripts render faster, especially on mobile." },
    ],
    capabilities: [
      "Semantic, accessible page templates",
      "Responsive layouts with grid, flexbox and container queries",
      "Accessibility audits and remediation (WCAG 2.2 AA)",
      "HTML email templates that render across major clients",
      "Converting designs into pixel-accurate, responsive markup",
    ],
    useCases: [
      { title: "Accessibility remediation", description: "Fixing focus order, labels, contrast and landmarks on an existing site." },
      { title: "Landing page build", description: "A fast, lightweight campaign page with no framework overhead." },
      { title: "Transactional email templates", description: "Branded emails that display correctly in Outlook, Gmail and Apple Mail." },
    ],
    advantages: [
      { title: "Universal support", description: "Works in every browser and device without dependencies." },
      { title: "Lowest overhead", description: "Pure HTML and CSS pages are often the fastest possible option." },
      { title: "Longevity", description: "Standards-based markup keeps working for years without upgrades." },
    ],
    considerations: [
      "Sites with many pages or frequent edits benefit from a CMS or framework rather than hand-written HTML.",
      "Complex interactive features need JavaScript on top.",
    ],
    related: ["javascript", "tailwind-css", "wordpress"],
    services: ["web-development", "ui-ux-design", "seo-performance-optimization"],
    seo: {
      title: "HTML & CSS Development Services",
      description: "Semantic HTML and modern CSS for accessible, responsive and fast websites, plus WCAG audits, remediation and email templates that render everywhere.",
    },
  },
];
