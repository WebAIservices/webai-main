import type { Project } from "@/types/content";

/**
 * Portfolio. Every project here is real, with public source code. They are
 * founder projects built by Anant — not paid client work — and are labelled
 * that way everywhere they appear. Screenshots in /public/projects were
 * captured from the live deployments (see scripts/capture-project-screenshots.mjs).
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
    slug: "ai-compiler",
    title: "AI Compiler",
    tagline: "Browser code editor with AI-assisted fixing and explanation",
    kind: "founder-project",
    status: "live",
    categories: ["ai-solutions", "web-applications"],
    industries: ["education"],
    services: ["ai-development", "generative-ai-solutions", "web-application-development"],
    technologies: ["react", "javascript", "tailwind-css", "nodejs", "expressjs", "large-language-models"],
    summary:
      "An online editor that runs code in five languages and uses a large language model to fix errors and explain code in plain language.",
    overview:
      "AI Compiler is a browser-based coding environment. You write Python, JavaScript, C++, Java or C in a VS Code–style editor, run it with one shortcut, and — when something breaks — ask the AI to fix it or explain what the code does. Code is saved per language in the browser, so switching languages doesn't lose work.",
    problem:
      "Beginners and people switching languages lose time on setup and cryptic error messages. Online compilers run code but leave you alone with the stack trace; chat assistants explain code but can't run it.",
    solution:
      "Put both in one loop. The Express back end proxies execution to a hosted multi-language runner and sends code plus errors to Google's Gemini model for fixes and explanations. API keys stay on the server, and the API is rate-limited to prevent abuse of the paid upstream services.",
    features: [
      "Monaco editor with syntax highlighting",
      "Python, JavaScript, C++, Java and C",
      "AI code fixing for syntax and logic errors",
      "Plain-language code explanations",
      "Run with Ctrl + Enter; copy output in one click",
      "Per-language autosave in the browser",
      "Server-side rate limiting",
      "Responsive layout for desktop and mobile",
    ],
    stack: [
      { label: "Frontend", items: ["React 19", "Vite", "Tailwind CSS", "Monaco Editor"] },
      { label: "Backend", items: ["Node.js", "Express", "express-rate-limit"] },
      { label: "AI", items: ["Google Gemini API"] },
      { label: "Execution", items: ["JDoodle API"] },
    ],
    architecture: {
      description:
        "A thin Express server sits between the browser and two paid upstream APIs, keeping keys server-side and applying rate limits.",
      flow: [
        { from: "Browser", to: "Express API", label: "Run · Fix · Explain" },
        { from: "Express API", to: "Code runner", label: "Execute" },
        { from: "Express API", to: "Gemini", label: "Fix & explain" },
      ],
    },
    challenges: [
      {
        title: "Making AI output usable in an editor",
        description:
          "A model reply is prose; an editor needs code. Prompts ask for the corrected program on its own so the fix can replace the editor contents directly, with explanations kept separate.",
      },
      {
        title: "Protecting paid upstream APIs",
        description:
          "Both the model and the code runner are billed per call. Keys never reach the browser and every endpoint sits behind rate limiting.",
      },
    ],
    outcomes: [],
    links: { github: "https://github.com/anantq2/ai-based-compiler", live: "https://ai-based-compiler.vercel.app" },
    images: [
      { src: "/projects/ai-compiler/desktop.png", alt: "AI Compiler editor with a Python program, Run Code button, and AI Fix and Explain actions", caption: "Editor and output panel (live deployment)", width: 1440, height: 900 },
      { src: "/projects/ai-compiler/mobile.png", alt: "AI Compiler on a mobile screen with the editor above the output panel", caption: "Stacked layout on mobile", width: 780, height: 1688 },
    ],
    year: "2026",
    featured: true,
    caseStudy: true,
    accent: "violet",
    seo: {
      title: "AI Compiler — AI-Assisted Online Code Editor",
      description:
        "Case study: a multi-language online code editor with AI code fixing and explanation, built with React, Express and the Gemini API behind rate limits.",
    },
  },
  {
    slug: "credit-approval-system",
    title: "Credit Approval System",
    tagline: "Loan eligibility and credit approval API",
    kind: "founder-project",
    status: "completed",
    categories: ["custom-software"],
    industries: ["finance-fintech"],
    services: ["custom-software-development", "api-development-integration"],
    technologies: ["python", "django", "postgresql", "redis", "docker"],
    summary:
      "A Django REST back end that registers customers, scores credit, checks loan eligibility, computes EMIs and issues loans — with background data ingestion via Celery.",
    overview:
      "The Credit Approval System is a back-end service for lending decisions. It registers customers with an approved limit derived from income, scores each customer from their loan history, applies approval rules that can also correct the offered interest rate, computes compound-interest EMIs, and creates loans while keeping the customer's current debt up to date.",
    problem:
      "Lending rules are easy to describe and easy to get wrong in code: scoring depends on historical data, approval thresholds interact with interest-rate corrections, and every decision must be repeatable. Historical customer and loan data also had to be loaded before the API could make any decision.",
    solution:
      "A Django REST Framework API with clear endpoints for each step, validation and explicit status codes. Historical data is ingested from spreadsheets by a Celery worker (Redis as broker) when the stack starts, so the web process stays responsive. PostgreSQL, Redis, the API and the worker run together with Docker Compose, and unit tests cover the APIs, the scoring logic and edge cases.",
    features: [
      "Customer registration with an income-based approved limit",
      "Credit score calculation from loan history",
      "Eligibility check with rule-based interest-rate correction",
      "Compound-interest EMI calculation",
      "Loan creation that updates current debt",
      "Loan views per loan and per customer, with repayments left",
      "Background Excel ingestion with Celery and Redis",
      "Validation, explicit HTTP status codes and unit tests",
    ],
    stack: [
      { label: "Backend", items: ["Python", "Django 4.2", "Django REST Framework"] },
      { label: "Jobs", items: ["Celery", "Redis (broker)"] },
      { label: "Data", items: ["PostgreSQL", "openpyxl"] },
      { label: "Ops", items: ["Docker", "Docker Compose"] },
    ],
    architecture: {
      description:
        "API and worker share one PostgreSQL database. On start-up the worker loads historical spreadsheets; the API serves registration, eligibility and loan endpoints.",
      flow: [
        { from: "API client", to: "Django REST API", label: "Register · Check · Create" },
        { from: "Django REST API", to: "PostgreSQL", label: "Customers & loans" },
        { from: "Django REST API", to: "Redis", label: "Queue ingestion" },
        { from: "Redis", to: "Celery worker", label: "Tasks" },
        { from: "Celery worker", to: "PostgreSQL", label: "Bulk load" },
      ],
    },
    challenges: [
      {
        title: "Deterministic financial rules",
        description:
          "Score bands, approval thresholds and rate corrections interact. Encoding them as small, tested functions keeps each decision explainable and repeatable.",
      },
      {
        title: "Loading history without blocking the API",
        description:
          "Bulk ingestion runs in a Celery worker, so the API is available while historical data loads.",
      },
    ],
    outcomes: [],
    links: { github: "https://github.com/anantq2/Credit-Approval-System" },
    images: [],
    year: "2025",
    featured: true,
    caseStudy: true,
    accent: "blue",
    seo: {
      title: "Credit Approval System — Django Loan Eligibility API",
      description:
        "Case study: a Django REST Framework service for credit scoring, loan eligibility, EMI calculation and loan creation, with Celery, Redis and Docker.",
    },
  },
  {
    slug: "restaurant-ordering-platform",
    title: "Restaurant Ordering Platform",
    tagline: "Restaurant, menu and online ordering platform with payments",
    kind: "founder-project",
    status: "completed",
    categories: ["web-applications", "ecommerce"],
    industries: ["restaurants-food", "ecommerce-retail"],
    services: ["web-application-development", "ecommerce-development"],
    technologies: ["react", "typescript", "tailwind-css", "nodejs", "expressjs", "mongodb"],
    summary:
      "A full-stack TypeScript platform where restaurants manage menus and orders, and customers search, order and pay online through Stripe.",
    overview:
      "A two-sided ordering platform. Restaurant owners set up their restaurant, add and edit menu items with photos, and manage incoming orders. Customers search and filter restaurants, build a cart, check out with Stripe and see their orders. Accounts include email verification and password reset.",
    problem:
      "Independent restaurants want online ordering without giving a large commission to aggregators, but a usable ordering system needs the full chain: catalog management, search, cart, secure payment, order status and accounts.",
    solution:
      "A React + TypeScript front end with typed stores and schema-validated forms, and an Express + TypeScript API on MongoDB. Payments use Stripe Checkout, with a webhook confirming paid orders on the server rather than trusting the browser. Menu photos upload to Cloudinary. Authentication uses hashed passwords and signed tokens in cookies, with verification and reset emails.",
    features: [
      "Restaurant profile, menu creation and editing with image upload",
      "Order management dashboard for restaurant owners",
      "Restaurant search and filtering",
      "Cart and Stripe Checkout with webhook confirmation",
      "Order success and status pages",
      "Sign-up, email verification, login and password reset",
      "Profile management and light/dark theme",
      "Typed client stores and schema-validated forms",
    ],
    stack: [
      { label: "Frontend", items: ["React", "TypeScript", "Vite", "Tailwind CSS", "shadcn/ui", "Zustand", "Zod"] },
      { label: "Backend", items: ["Node.js", "Express", "TypeScript", "MongoDB", "Mongoose"] },
      { label: "Integrations", items: ["Stripe Checkout & webhooks", "Cloudinary", "Transactional email"] },
      { label: "Security", items: ["bcrypt password hashing", "JWT in HTTP-only cookies"] },
    ],
    architecture: {
      description:
        "Stripe is the source of truth for payment: the order is marked paid only when the signed webhook arrives at the API.",
      flow: [
        { from: "Browser", to: "Express API", label: "Menus, cart, orders" },
        { from: "Express API", to: "MongoDB", label: "Data" },
        { from: "Express API", to: "Cloudinary", label: "Menu images" },
        { from: "Browser", to: "Stripe Checkout", label: "Payment" },
        { from: "Stripe Checkout", to: "Express API", label: "Signed webhook" },
      ],
    },
    challenges: [
      {
        title: "Trustworthy payment confirmation",
        description:
          "A redirect back from checkout can be faked or interrupted. Orders are confirmed from Stripe's signed webhook on the server instead.",
      },
      {
        title: "Two very different user journeys",
        description:
          "Owners and customers need different navigation, permissions and data. Separate admin routes and typed stores keep the two flows from leaking into each other.",
      },
    ],
    outcomes: [],
    links: { github: "https://github.com/anantq2/Restaurant-App" },
    images: [],
    year: "2026",
    featured: false,
    caseStudy: true,
    accent: "amber",
    seo: {
      title: "Restaurant Ordering Platform — MERN + Stripe",
      description:
        "Case study: a TypeScript restaurant ordering platform with menu management, search, cart, Stripe Checkout with webhooks, Cloudinary uploads and auth.",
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
