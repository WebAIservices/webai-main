import type { Project } from "@/types/content";

/**
 * Portfolio records include founder projects and reviews of public websites.
 * Screenshots in /public/projects were captured from the live sites.
 */
export const projects: Project[] = [
  {
    slug: "codeinterview",
    title: "CodeInterview",
    tagline: "Real-time collaborative coding interview platform",
    kind: "founder-project",
    status: "live",
    categories: ["web-applications", "saas-platforms"],
    industries: ["education", "startups-saas"],
    services: ["web-application-development", "saas-development", "api-development-integration"],
    technologies: ["react", "javascript", "tailwind-css", "nodejs", "expressjs", "mongodb"],
    summary:
      "A full-stack platform for mock technical interviews and pair programming: a shared code editor, video rooms, chat, sandboxed code execution and solo practice problems.",
    overview:
      "CodeInterview lets two people work on the same code at the same time while they talk. A host opens a public room or shares an invite code for a private one; both participants edit together in a Monaco editor, run code in a hosted sandbox, and talk over video with chat, screen sharing and reactions. Between interviews, candidates can practise problems by difficulty, and hosts can review past sessions with saved code snapshots and execution history.",
    problem:
      "Remote technical interviews usually mean juggling three tools at once — a video call, a shared document that cannot run code, and a separate online compiler. Context gets lost between them, nothing is recorded in one place, and running untrusted code safely is not something an interview team should have to think about.",
    solution:
      "One application that combines the three. Editor state and collaborator cursors are synchronized with Yjs over WebSockets and persisted to MongoDB, so a session survives reconnects. Video, chat and screen sharing are delegated to Stream rather than rebuilt. Code never runs on the application server: the Express API forwards it to an isolated sandbox provider with per-user and per-process limits on starts, concurrency, runtime and payload size. Authentication is handled by Clerk, and background jobs (user lifecycle events, cleanup of inactive rooms) run through Inngest.",
    features: [
      "Public rooms and private rooms joined by invite code",
      "Shared Monaco editor with live collaborator cursors (Yjs + WebSockets)",
      "Video, chat, screen sharing and reactions",
      "Sandboxed execution for JavaScript, Python, Java and C++ via API",
      "Practice mode with problems by difficulty and output comparison",
      "Session history with code snapshots and execution logs",
      "Per-user and per-process execution rate limits",
      "Automatic completion of inactive rooms via session heartbeats",
    ],
    stack: [
      { label: "Frontend", items: ["React 19", "Vite", "Tailwind CSS", "daisyUI", "TanStack Query", "Axios"] },
      { label: "Backend", items: ["Node.js", "Express 5", "MongoDB", "Mongoose"] },
      { label: "Collaboration", items: ["Monaco Editor", "Yjs", "y-monaco", "WebSockets"] },
      { label: "Services", items: ["Clerk (auth)", "Stream (video & chat)", "OnlineCompiler.io (sandbox)", "Inngest (jobs)"] },
    ],
    architecture: {
      description:
        "The browser talks to three back ends: the Express REST API for sessions and execution, a Yjs WebSocket server for shared editor state (both in the same Node process), and Stream for media. MongoDB stores users, sessions and the collaborative document; execution is delegated to an external sandbox.",
      flow: [
        { from: "Browser", to: "Express API", label: "REST" },
        { from: "Browser", to: "Yjs server", label: "Shared code & cursors" },
        { from: "Browser", to: "Stream", label: "Video & chat" },
        { from: "Express API", to: "MongoDB", label: "Sessions & users" },
        { from: "Yjs server", to: "MongoDB", label: "Editor state" },
        { from: "Express API", to: "Sandbox", label: "Isolated execution" },
      ],
    },
    challenges: [
      {
        title: "Keeping two editors in sync",
        description:
          "Character-level conflicts are inevitable when two people type in the same file. Using a CRDT (Yjs) instead of sending whole-document updates means concurrent edits merge deterministically and cursors stay accurate.",
      },
      {
        title: "Running untrusted code safely",
        description:
          "Code from an interview is untrusted by definition. Execution is isolated at an external sandbox, and the API enforces limits on starts per minute, concurrent runs, execution time and source and input size before anything is sent.",
      },
      {
        title: "Cleaning up abandoned sessions",
        description:
          "Interviews end without anyone clicking “end”. Session heartbeats plus a scheduled background job mark inactive rooms complete so dashboards stay accurate.",
      },
    ],
    outcomes: [],
    links: { github: "https://github.com/anantq2/CodeInterview", live: "https://codeinterview-anant.vercel.app" },
    images: [
      { src: "/projects/codeinterview/desktop.png", alt: "CodeInterview landing page with the headline “Code Together, Learn Together”", caption: "Landing page (live deployment)", width: 1440, height: 660 },
      { src: "/projects/codeinterview/features.png", alt: "CodeInterview feature overview: video calls, live code editor, pair programming, sandboxed execution", caption: "Feature overview", width: 1440, height: 660 },
      { src: "/projects/codeinterview/mobile.png", alt: "CodeInterview landing page on a mobile screen", caption: "Responsive layout on mobile", width: 780, height: 1688 },
    ],
    year: "2026",
    featured: true,
    caseStudy: true,
    accent: "teal",
    seo: {
      title: "CodeInterview — Collaborative Coding Interview Platform",
      description:
        "Case study: a real-time coding interview platform with a shared Monaco editor, Yjs sync, video rooms, sandboxed execution and practice problems.",
    },
  },
  {
    slug: "prabhjastech",
    title: "Prabhjas Tech",
    tagline: "Technology consulting and digital services website",
    kind: "website-review",
    status: "live",
    categories: ["business-websites"],
    industries: ["professional-services"],
    services: [],
    technologies: [],
    summary:
      "A technology consultancy website presenting web and app development, automation and digital growth services with a filterable work showcase and consultation booking.",
    overview:
      "Prabhjas Tech presents digital product development and workflow automation services for startups and established businesses. The site covers websites, apps, AI integrations, analytics and cloud services, with project examples for visitors evaluating a technology partner.",
    problem:
      "Prospective clients need to identify which service fits their project and see examples of similar work before arranging a consultation.",
    solution:
      "Service cards explain the consultancy's offerings, category filters help visitors find relevant work, and a booking page provides a direct path to a discussion.",
    features: ["Service directory", "Filterable project showcase", "Individual project write-ups", "Consultation booking"],
    stack: [],
    challenges: [],
    outcomes: [],
    links: { live: "https://prabhjastech.com/" },
    images: [
      { src: "/projects/prabhjastech/desktop.webp", alt: "Prabhjas Tech homepage with links to services and work", width: 1440, height: 900 },
    ],
    featured: false,
    caseStudy: false,
    accent: "blue",
    seo: {
      title: "Prabhjas Tech — Technology Consulting Website",
      description: "A review of the Prabhjas Tech services website, its filterable work showcase and consultation booking.",
    },
  },
  {
    slug: "zafiroindio",
    title: "Zafiro Indio",
    tagline: "Home textiles e-commerce storefront",
    kind: "website-review",
    status: "live",
    categories: ["ecommerce"],
    industries: ["ecommerce-retail"],
    services: [],
    technologies: [],
    summary:
      "A Jaipur home textiles store for hand block-printed bedding, rugs and table linen, with collection browsing, size selection and bulk-order enquiries.",
    overview:
      "Zafiro Indio sells Jaipur-made cotton home textiles, including percale bedsheets, rugs, table runners, placemats and throws. The site introduces the founder and explains the hand block-printing process behind the products.",
    problem:
      "Retail shoppers need to compare patterns and sizes before buying, while bulk buyers need an enquiry path for larger orders.",
    solution:
      "Collection photography shows the textiles in furnished rooms. Product variants and quick-add controls support retail orders, while a separate bulk-order page handles larger enquiries.",
    features: ["Collection and product browsing", "Size options and quick add", "Wishlist and order tracking", "Bulk-order enquiries"],
    stack: [],
    challenges: [],
    outcomes: [],
    links: { live: "https://zafiroindio.com/" },
    images: [
      { src: "/projects/zafiroindio/desktop.webp", alt: "Zafiro Indio homepage showcasing its hand block-printed collection", width: 1440, height: 900 },
    ],
    featured: false,
    caseStudy: false,
    accent: "blue",
    seo: {
      title: "Zafiro Indio — Home Textiles Storefront",
      description: "Explore the Zafiro Indio home textiles storefront, including collections, product options and bulk-order enquiries.",
    },
  },
  {
    slug: "theanayat",
    title: "Anayat",
    tagline: "Online storefront for wall art and home décor",
    kind: "website-review",
    status: "live",
    categories: ["ecommerce"],
    industries: ["ecommerce-retail"],
    services: [],
    technologies: [],
    summary:
      "An online shop for canvas art, wall hangings and gifts, with collections, product variants and shopping cart access.",
    overview:
      "Anayat sells artwork and decorative accessories for homes, offices and gifts. The catalog pairs canvas prints, including devotional and landscape artwork, with smaller products such as wooden key holders and bookmarks.",
    problem:
      "Décor and gift shoppers need to explore a varied catalog and check prices and available options for specific pieces.",
    solution:
      "Photography and product carousels help shoppers discover collections. Shop filters and sorting narrow the selection, and individual listings show artwork, variants and prices.",
    features: ["Collections, filters and sorting", "Canvas size and price options", "Product quick views", "Cart and account access"],
    stack: [],
    challenges: [],
    outcomes: [],
    links: { live: "https://theanayat.com/" },
    images: [
      { src: "/projects/theanayat/desktop.webp", alt: "Anayat homepage highlighting decorative products and collections", width: 1440, height: 900 },
    ],
    featured: false,
    caseStudy: false,
    accent: "blue",
    seo: {
      title: "Anayat — Wall Art and Home Décor Storefront",
      description: "A review of the Anayat online shop for canvas wall art, home décor and gifts, including its catalog and product browsing.",
    },
  },
  {
    slug: "hscompany",
    title: "Harmohinder Singh & Company",
    tagline: "Commercial signage and printing services website",
    kind: "website-review",
    status: "live",
    categories: ["business-websites"],
    industries: ["manufacturing"],
    services: [],
    technologies: [],
    summary:
      "A services and enquiry site for a Jaipur signage manufacturer, showcasing LED signs, commercial printing, CNC fabrication and event branding.",
    overview:
      "Harmohinder Singh & Company manufactures, supplies and installs signage. Its website also presents UV and fabric printing, CNC cutting, in-store branding and exhibition displays for retailers, offices and event teams.",
    problem:
      "Buyers need to assess the company's equipment, fabrication options and installation examples before enquiring about specific work.",
    solution:
      "The site combines installation photography with separate service, equipment and gallery pages, supported by enquiry links.",
    features: ["Service and product catalog", "Production equipment overview", "Branding and installation gallery", "Service enquiry links"],
    stack: [],
    challenges: [],
    outcomes: [],
    links: { live: "https://hscompany.in/" },
    images: [
      { src: "/projects/hscompany/desktop.webp", alt: "Harmohinder Singh & Company homepage showcasing signage services", width: 1440, height: 900 },
    ],
    featured: false,
    caseStudy: false,
    accent: "blue",
    seo: {
      title: "Harmohinder Singh & Company — Signage and Printing Website",
      description: "A review of the Harmohinder Singh & Company service catalog, equipment overview and signage enquiry website.",
    },
  },
  {
    slug: "cognify",
    title: "Traincape LMS",
    tagline: "Online learning platform for learners and instructors",
    kind: "website-review",
    status: "live",
    categories: ["web-applications"],
    industries: ["education"],
    services: [],
    technologies: [],
    summary:
      "The Traincape LMS website introduces online training and provides separate routes for browsing courses, comparing plans and exploring instructor opportunities.",
    overview:
      "The public learning management platform at the Cognify address is branded Traincape LMS. It presents industry-focused online training for students and professionals, with separate entry points for instructors and business visitors.",
    problem:
      "Learners need to find where to start exploring training, while prospective instructors and business visitors need paths relevant to their roles.",
    solution:
      "The homepage offers distinct calls to browse courses and explore teaching. The main navigation also links to pricing, business enquiries and account access.",
    features: ["Course catalog", "Plans and pricing", "Instructor information", "Business enquiry link", "Account sign-in"],
    stack: [],
    challenges: [],
    outcomes: [],
    links: { live: "https://cognify.traincapetech.in/" },
    images: [
      { src: "/projects/cognify/desktop.webp", alt: "Traincape LMS homepage with course discovery and instructor links", width: 1440, height: 900 },
    ],
    featured: false,
    caseStudy: false,
    accent: "blue",
    seo: {
      title: "Traincape LMS — Online Learning Website",
      description: "A review of the public Traincape LMS homepage at the Cognify address, including course discovery and instructor pathways.",
    },
  },
  {
    slug: "arjanlogistics",
    title: "Arjan Logistics",
    tagline: "Full-truckload freight services website",
    kind: "website-review",
    status: "live",
    categories: ["business-websites"],
    industries: ["logistics-transportation"],
    services: [],
    technologies: [],
    summary:
      "A freight services site for Indian businesses with a lane overview, a freight cost calculator and a logistics audit enquiry.",
    overview:
      "Arjan Logistics arranges dedicated full-truckload transport across India. The site explains truck placement, GPS-based shipment tracking and the dispatch and delivery documentation available to business shippers.",
    problem:
      "Shipping teams need to check route coverage and understand how a freight provider handles tracking, paperwork and costs before sending an enquiry.",
    solution:
      "The website explains its freight lanes and shipping process. Interactive examples, an illustrative cost calculator and an audit enquiry give visitors ways to evaluate the service against their own needs.",
    features: ["Freight lane overview", "Interactive freight cost calculator", "Shipping priority selector", "Logistics audit enquiry"],
    stack: [],
    challenges: [],
    outcomes: [],
    links: { live: "https://arjanlogistics.com/" },
    images: [
      { src: "/projects/arjanlogistics/desktop.webp", alt: "Arjan Logistics homepage introducing its full-truckload freight service", width: 1440, height: 900 },
    ],
    featured: false,
    caseStudy: false,
    accent: "blue",
    seo: {
      title: "Arjan Logistics — Full-Truckload Freight Website",
      description: "A review of the Arjan Logistics freight website, including its lane overview, cost calculator and audit enquiry.",
    },
  },
];

/**
 * Concept builds the studio plans to produce as public demos. They are shown
 * as a roadmap only — no detail pages, screenshots or claims until they exist.
 */
export const conceptProjects: { title: string; description: string; category: string }[] = [
  { title: "Luxury real estate website", description: "Listing search, rich property pages and enquiry routing.", category: "Business Websites" },
  { title: "Construction company website", description: "Project showcase, capability statements and tender enquiries.", category: "Business Websites" },
  { title: "Premium e-commerce store", description: "Headless storefront with fast product discovery and checkout.", category: "E-commerce" },
  { title: "AI customer support platform", description: "Retrieval-grounded answers with human hand-off.", category: "AI Solutions" },
  { title: "Business CRM", description: "Pipeline, follow-ups and reporting for small sales teams.", category: "SaaS Platforms" },
  { title: "Appointment booking platform", description: "Availability, reminders and payments for service businesses.", category: "Web Applications" },
  { title: "Professional corporate website", description: "Content-managed site with strong information architecture.", category: "Business Websites" },
];

export function getLocalProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
