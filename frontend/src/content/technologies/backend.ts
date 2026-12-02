import type { Technology } from "@/types/content";

export const backendTechnologies: Technology[] = [
  {
    slug: "nodejs",
    name: "Node.js",
    category: "backend",
    summary: "A JavaScript runtime for APIs, real-time features and backend services that share a language with the frontend.",
    website: "https://nodejs.org",
    hero: {
      headline: "Node.js backends for APIs and real-time products",
      intro: "We build Node.js services that handle many concurrent connections, from REST APIs to live collaboration over WebSockets.",
    },
    overview: [
      "Node.js runs JavaScript on the server. Its event-driven, non-blocking design handles many simultaneous connections efficiently, which suits APIs, chat, notifications and other workloads that spend most of their time waiting on networks and databases.",
      "Because the frontend is also JavaScript or TypeScript, teams can share validation logic and types across the stack. Node.js runs on traditional servers, in containers and on serverless platforms.",
    ],
    whyBusinesses: [
      { title: "One language end to end", description: "Shared code and types between browser and server reduce duplication and mismatches." },
      { title: "Real-time capability", description: "WebSockets and streaming are natural fits for collaborative and live features." },
      { title: "Flexible hosting", description: "Runs on serverless functions, containers or virtual machines." },
    ],
    capabilities: [
      "REST and GraphQL APIs",
      "Real-time features with WebSockets (chat, presence, collaborative editing)",
      "Background jobs, queues and scheduled tasks",
      "Payment, email and third-party integrations with webhooks",
      "Authentication and role-based access control",
      "Performance profiling and memory-leak investigation",
    ],
    useCases: [
      { title: "Collaborative application", description: "Several users editing the same document with live cursors and presence." },
      { title: "Integration hub", description: "A service that syncs orders between a storefront, ERP and shipping provider." },
      { title: "Mobile app backend", description: "Authentication, push notifications and data APIs for iOS and Android apps." },
    ],
    advantages: [
      { title: "High concurrency", description: "Efficient for I/O-heavy workloads with many open connections." },
      { title: "Fast iteration", description: "A large package ecosystem shortens development time." },
      { title: "Streaming support", description: "Well suited to streaming AI responses, files and events to clients." },
    ],
    considerations: [
      "CPU-heavy work such as large data processing or ML training is better done in Python or a compiled language.",
      "The npm ecosystem requires dependency hygiene: audits, lockfiles and update policies.",
    ],
    related: ["expressjs", "nestjs", "typescript", "mongodb", "postgresql"],
    services: ["api-development-integration", "web-application-development", "saas-development", "custom-software-development"],
    seo: {
      title: "Node.js Development Services",
      description: "Node.js backend development for REST APIs, real-time WebSocket features, integrations and background jobs, written in TypeScript and built to scale.",
    },
  },
  {
    slug: "expressjs",
    name: "Express.js",
    category: "backend",
    summary: "A minimal Node.js web framework for lean, flexible APIs and services.",
    website: "https://expressjs.com",
    hero: {
      headline: "Lean Express.js APIs with production-grade structure",
      intro: "Express is minimal by design. We add the structure it leaves out: validation, error handling, security headers, logging and tests.",
    },
    overview: [
      "Express is the long-standing, minimal web framework for Node.js. It provides routing and middleware and leaves architectural decisions to the team, which makes it quick to start and easy to understand.",
      "That flexibility is also its risk: without conventions, Express projects can drift. We apply a consistent structure (routes, services, data access, validation) so the codebase stays predictable as it grows.",
    ],
    whyBusinesses: [
      { title: "Quick to build", description: "Small APIs and integrations can go from idea to deployment quickly." },
      { title: "Easy to hire for", description: "Express is familiar to most Node.js developers." },
      { title: "Lightweight", description: "Few abstractions mean low overhead and simple debugging." },
    ],
    capabilities: [
      "REST APIs with schema validation and consistent error responses",
      "Webhook receivers for Stripe, Shopify and other platforms",
      "Rate limiting, CORS and security header configuration",
      "Refactoring and hardening existing Express codebases",
      "Containerized deployment with health checks",
    ],
    useCases: [
      { title: "Payment webhook service", description: "Verifying signatures and updating orders when payments succeed or fail." },
      { title: "Backend for a single-page app", description: "Authentication and data endpoints for a React frontend." },
      { title: "Legacy API hardening", description: "Adding validation, rate limits and tests to an API already in production." },
    ],
    advantages: [
      { title: "Simplicity", description: "Middleware-based design is easy to follow and extend." },
      { title: "Ecosystem", description: "Middleware exists for sessions, uploads, compression and security." },
      { title: "Flexibility", description: "No enforced structure, so it adapts to small and unusual projects." },
    ],
    considerations: [
      "For large teams and complex domains, NestJS provides structure Express leaves to you.",
      "For server-rendered web apps, Next.js route handlers may remove the need for a separate API.",
    ],
    related: ["nodejs", "nestjs", "typescript", "mongodb"],
    services: ["api-development-integration", "web-application-development", "custom-software-development"],
    seo: {
      title: "Express.js API Development",
      description: "Express.js API development with validation, error handling, rate limiting and tests: lean Node.js services that stay structured as your product grows.",
    },
  },
  {
    slug: "nestjs",
    name: "NestJS",
    category: "backend",
    summary: "A structured, TypeScript-first Node.js framework for large and long-lived backend systems.",
    website: "https://nestjs.com",
    hero: {
      headline: "NestJS backends structured for growing teams",
      intro: "For complex domains and multi-developer teams, we use NestJS to keep modules, dependencies and tests organized.",
    },
    overview: [
      "NestJS is a Node.js framework written in TypeScript. It organizes code into modules, controllers and providers with dependency injection, a pattern familiar to developers who have used Angular, Spring or .NET.",
      "It includes first-class support for REST, GraphQL, WebSockets, microservice transports, queues and scheduled jobs, along with a testing setup that makes isolating business logic straightforward.",
    ],
    whyBusinesses: [
      { title: "Maintainable at scale", description: "Enforced structure keeps large codebases consistent as developers come and go." },
      { title: "Testability", description: "Dependency injection makes business logic easy to unit test." },
      { title: "Batteries included", description: "Validation, configuration, queues and scheduling are built-in patterns." },
    ],
    capabilities: [
      "Modular backends for SaaS and enterprise systems",
      "GraphQL and REST APIs with generated documentation",
      "Multi-tenant architectures with role-based access",
      "Background processing with queues and scheduled jobs",
      "Event-driven integrations between services",
    ],
    useCases: [
      { title: "B2B SaaS backend", description: "Tenants, billing, permissions and audit logging organized into clear modules." },
      { title: "Operations platform", description: "Workflows, approvals and notifications for internal teams." },
      { title: "API platform", description: "Versioned public APIs with OpenAPI documentation for partners." },
    ],
    advantages: [
      { title: "Clear architecture", description: "Modules and providers give every piece of logic an obvious home." },
      { title: "TypeScript-native", description: "Strong typing throughout, including decorators for validation." },
      { title: "OpenAPI generation", description: "API documentation generated from the code stays accurate." },
    ],
    considerations: [
      "For small APIs or prototypes, the framework's ceremony can slow delivery compared with Express or Fastify.",
      "Teams new to dependency injection need a short ramp-up.",
    ],
    related: ["nodejs", "typescript", "postgresql", "redis"],
    services: ["saas-development", "api-development-integration", "custom-software-development"],
    seo: {
      title: "NestJS Development Services",
      description: "NestJS backend development for SaaS and enterprise systems: modular TypeScript architecture, GraphQL or REST APIs, queues and testable business logic.",
    },
  },
  {
    slug: "python",
    name: "Python",
    category: "backend",
    summary: "A versatile language for backends, data processing, automation and machine learning.",
    website: "https://www.python.org",
    hero: {
      headline: "Python for backends, data pipelines and AI workloads",
      intro: "We use Python where it shines: data-heavy services, automation scripts and AI systems that need its scientific ecosystem.",
    },
    overview: [
      "Python is a general-purpose language known for readable syntax and an unmatched ecosystem for data and machine learning, including pandas, NumPy, scikit-learn and the major AI SDKs.",
      "On the web, Python powers backends through Django and FastAPI. It is also the default choice for automation: scheduled reports, data imports, file processing and integrations between business systems.",
    ],
    whyBusinesses: [
      { title: "AI and data ecosystem", description: "Most AI and data libraries are built for Python first." },
      { title: "Readable code", description: "Clear syntax makes business logic easier to review and maintain." },
      { title: "Automation", description: "Ideal for replacing repetitive manual work with reliable scripts and jobs." },
    ],
    capabilities: [
      "Backend APIs with Django and FastAPI",
      "Data pipelines, imports and ETL jobs",
      "AI features using LLM SDKs, embeddings and retrieval",
      "Spreadsheet and document processing automation",
      "Background workers with Celery and Redis",
      "Web scraping and data collection within site terms",
    ],
    useCases: [
      { title: "Automated reporting", description: "Pulling data from several systems into a scheduled, formatted report." },
      { title: "Document processing", description: "Extracting fields from PDFs and spreadsheets into a database." },
      { title: "AI-powered backend", description: "An API that combines business data with language models." },
    ],
    advantages: [
      { title: "Library depth", description: "Mature packages exist for data, science, finance and AI." },
      { title: "Productivity", description: "Concise code shortens development for data-heavy logic." },
      { title: "Interoperability", description: "Works well as a service alongside Node.js or other stacks." },
    ],
    considerations: [
      "For highly concurrent real-time features, Node.js is often simpler.",
      "Python is slower for raw CPU work unless the heavy lifting is done in native libraries.",
    ],
    related: ["django", "fastapi", "postgresql", "large-language-models"],
    services: ["ai-development", "business-process-automation", "api-development-integration", "custom-software-development"],
    seo: {
      title: "Python Development Services",
      description: "Python development for APIs, data pipelines, automation and AI features, using Django, FastAPI, Celery and the leading machine learning libraries.",
    },
  },
  {
    slug: "django",
    name: "Django",
    category: "backend",
    summary: "A full-featured Python framework with an ORM, admin panel and security defaults out of the box.",
    website: "https://www.djangoproject.com",
    hero: {
      headline: "Django applications with security and an admin panel from day one",
      intro: "Django ships with authentication, an ORM, migrations and a ready-made admin. We use it for data-rich business systems that need to be dependable.",
    },
    overview: [
      "Django is a mature Python web framework that follows a batteries-included approach. It provides an object-relational mapper, schema migrations, authentication, forms and an automatically generated admin interface.",
      "Combined with Django REST Framework it becomes a strong API backend, and with Celery it handles background processing. Built-in protections against SQL injection, cross-site scripting and CSRF make secure defaults the norm.",
    ],
    whyBusinesses: [
      { title: "Admin panel included", description: "Staff can manage data through a generated admin without a custom build." },
      { title: "Secure defaults", description: "Common web vulnerabilities are handled by the framework." },
      { title: "Long-term stability", description: "Long-term support releases and careful deprecation make upgrades predictable." },
    ],
    capabilities: [
      "REST APIs with Django REST Framework",
      "Business systems with custom admin workflows",
      "Background processing with Celery and Redis",
      "PostgreSQL data models with migrations",
      "Dockerized deployments with docker-compose",
    ],
    useCases: [
      { title: "Loan and eligibility engine", description: "Rules-based approval APIs with calculated limits and repayment schedules." },
      { title: "Internal operations system", description: "Inventory, bookings or case management with a staff admin." },
      { title: "Data-backed web platform", description: "A content or marketplace backend with complex relationships." },
    ],
    advantages: [
      { title: "Productivity", description: "Built-in features cover most of what a business application needs." },
      { title: "ORM and migrations", description: "Database changes are versioned and repeatable." },
      { title: "Documentation", description: "Excellent official documentation lowers onboarding time." },
    ],
    considerations: [
      "For lightweight, async-first APIs, FastAPI is leaner.",
      "Highly interactive frontends are usually built separately in React rather than Django templates.",
    ],
    related: ["python", "postgresql", "redis", "docker"],
    services: ["custom-software-development", "api-development-integration", "web-application-development"],
    seo: {
      title: "Django Development Services",
      description: "Django development for secure, data-rich business systems: REST APIs, admin workflows, Celery background jobs and PostgreSQL with versioned migrations.",
    },
  },
  {
    slug: "fastapi",
    name: "FastAPI",
    category: "backend",
    summary: "A modern, async Python framework for fast, typed APIs with automatic documentation.",
    website: "https://fastapi.tiangolo.com",
    hero: {
      headline: "FastAPI services for typed, documented APIs and AI backends",
      intro: "FastAPI pairs Python type hints with automatic validation and OpenAPI docs. We use it for AI services, microservices and data APIs.",
    },
    overview: [
      "FastAPI is a Python framework for building APIs using standard type hints. Request and response models (via Pydantic) are validated automatically, and interactive OpenAPI documentation is generated from the code.",
      "It is async-first, which makes it efficient for services that call external APIs such as language model providers. That has made it a common choice for AI backends and model-serving endpoints.",
    ],
    whyBusinesses: [
      { title: "Automatic API docs", description: "Partners and frontend developers get accurate, interactive documentation for free." },
      { title: "Validation built in", description: "Invalid requests are rejected with clear errors before reaching business logic." },
      { title: "AI-friendly", description: "Async handling and streaming suit LLM-powered features." },
    ],
    capabilities: [
      "AI inference and RAG service endpoints with streaming",
      "Typed microservices with Pydantic models",
      "OpenAPI-documented partner APIs",
      "Background tasks and job queues",
      "Authentication with OAuth2 and JWT",
    ],
    useCases: [
      { title: "AI assistant backend", description: "An API that retrieves company documents and streams model answers." },
      { title: "Data service", description: "A typed API in front of analytics or reporting data." },
      { title: "Model serving", description: "Wrapping a trained model behind a validated, monitored endpoint." },
    ],
    advantages: [
      { title: "Type-driven", description: "Python type hints drive validation, serialization and docs." },
      { title: "Async performance", description: "Handles many concurrent I/O-bound requests efficiently." },
      { title: "Small footprint", description: "Minimal boilerplate compared with full-stack frameworks." },
    ],
    considerations: [
      "It has no built-in admin panel or ORM; Django is better when those matter.",
      "Async code requires care with blocking libraries.",
    ],
    related: ["python", "django", "postgresql", "rag"],
    services: ["ai-development", "api-development-integration", "rag-applications"],
    seo: {
      title: "FastAPI Development Services",
      description: "FastAPI development for typed Python APIs: automatic OpenAPI docs, Pydantic validation, async streaming and backends for AI and RAG-powered features.",
    },
  },
];
