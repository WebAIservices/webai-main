import type { Technology } from "@/types/content";

export const cloudTechnologies: Technology[] = [
  {
    slug: "aws",
    name: "AWS",
    category: "cloud",
    summary: "Amazon Web Services: the broadest cloud platform for hosting, storage, databases and serverless workloads.",
    website: "https://aws.amazon.com",
    hero: {
      headline: "AWS infrastructure sized to what your product actually needs",
      intro: "We set up AWS environments that are secure, observable and cost-aware, without over-engineering for scale you don't have yet.",
    },
    overview: [
      "Amazon Web Services offers hundreds of services, from virtual servers (EC2) and containers (ECS, Fargate) to serverless functions (Lambda), object storage (S3), managed databases (RDS) and content delivery (CloudFront).",
      "That breadth is powerful but easy to misuse. Most products need a small, well-configured subset: least-privilege IAM, private networking for databases, automated backups, monitoring and budget alerts.",
    ],
    whyBusinesses: [
      { title: "Global reach", description: "Regions worldwide let you host close to customers and meet data residency needs." },
      { title: "Pay for usage", description: "Resources scale up and down with demand." },
      { title: "Managed services", description: "Databases, queues and storage without running servers yourself." },
    ],
    capabilities: [
      "Infrastructure as code with Terraform or AWS CDK",
      "Container hosting on ECS/Fargate",
      "S3 + CloudFront for files and static assets",
      "RDS PostgreSQL with backups and private networking",
      "IAM least-privilege policies and secrets management",
      "Cost reviews and budget alerts",
    ],
    useCases: [
      { title: "Containerized SaaS hosting", description: "API and workers on Fargate with a managed PostgreSQL database." },
      { title: "Media storage", description: "Secure uploads to S3 with signed URLs and CDN delivery." },
      { title: "Cost reduction", description: "Right-sizing over-provisioned resources and removing unused ones." },
    ],
    advantages: [
      { title: "Service breadth", description: "Almost any infrastructure need has a managed option." },
      { title: "Maturity", description: "Well-documented, battle-tested services." },
      { title: "Compliance tooling", description: "Logging, encryption and audit features for regulated workloads." },
    ],
    considerations: [
      "For frontend-heavy web apps, platforms like Vercel are simpler and often cheaper to operate.",
      "AWS bills can grow unexpectedly without tagging, budgets and regular reviews.",
    ],
    related: ["docker", "nginx", "github-actions", "postgresql"],
    services: ["cloud-devops", "saas-development", "custom-software-development"],
    seo: {
      title: "AWS Cloud Services & DevOps",
      description: "AWS setup and DevOps: infrastructure as code, containers on Fargate, RDS, S3 and CloudFront, least-privilege IAM and cost reviews sized to your product.",
    },
  },
  {
    slug: "docker",
    name: "Docker",
    category: "cloud",
    summary: "Containers that package an application with its dependencies so it runs the same everywhere.",
    website: "https://www.docker.com",
    hero: {
      headline: "Docker setups that make environments reproducible",
      intro: "We containerize applications so development, staging and production run the same way, ending \"works on my machine\" problems.",
    },
    overview: [
      "Docker packages an application, its runtime and its dependencies into an image that runs identically on a laptop, a CI server or a cloud host. Docker Compose describes multi-service setups, such as an API, database, cache and worker, in a single file.",
      "Containers are the common unit of deployment for most cloud platforms, so a well-built image makes hosting choices flexible.",
    ],
    whyBusinesses: [
      { title: "Consistent environments", description: "The same image runs in development and production." },
      { title: "Faster onboarding", description: "New developers start the full stack with one command." },
      { title: "Portable hosting", description: "Move between providers without rewriting deployment." },
    ],
    capabilities: [
      "Multi-stage Dockerfiles with small, secure images",
      "Docker Compose for local multi-service development",
      "Containerized background workers and schedulers",
      "Image vulnerability scanning in CI",
      "Deployment to ECS, Cloud Run, Fly.io or VPS hosts",
    ],
    useCases: [
      { title: "Django + Celery + Redis stack", description: "API, workers, broker and database started together with Compose." },
      { title: "Legacy app stabilization", description: "Containerizing an old app so it can move off an ageing server." },
      { title: "Consistent CI", description: "Tests run in the same container as production." },
    ],
    advantages: [
      { title: "Isolation", description: "Dependencies don't conflict between services." },
      { title: "Repeatability", description: "Images are versioned and rebuildable." },
      { title: "Ecosystem", description: "Supported by every major CI system and cloud." },
    ],
    considerations: [
      "Serverless platforms remove the need to manage containers for many web apps.",
      "Images must be updated regularly to pick up security patches.",
    ],
    related: ["aws", "nginx", "github-actions", "redis"],
    services: ["cloud-devops", "custom-software-development"],
    seo: {
      title: "Docker Containerization Services",
      description: "Docker containerization with multi-stage builds, Compose for local stacks, scanned images and deployment to the cloud host that fits your product.",
    },
  },
  {
    slug: "nginx",
    name: "Nginx",
    category: "cloud",
    summary: "A high-performance web server and reverse proxy for serving, routing and securing traffic.",
    website: "https://nginx.org",
    hero: {
      headline: "Nginx configuration for fast, secure traffic handling",
      intro: "We configure Nginx as a reverse proxy, TLS terminator and static file server for self-hosted applications.",
    },
    overview: [
      "Nginx is a web server widely used as a reverse proxy: it sits in front of application servers, terminates HTTPS, compresses responses, serves static files and routes requests to the right service.",
      "It also handles load balancing, caching and request limits, which makes it a common building block in self-hosted and VPS deployments.",
    ],
    whyBusinesses: [
      { title: "Performance", description: "Serves static assets and handles many connections efficiently." },
      { title: "Security layer", description: "TLS, security headers and request limits in one place." },
      { title: "Low cost", description: "Open source and light on resources." },
    ],
    capabilities: [
      "Reverse proxy setup for Node.js and Python apps",
      "HTTPS with automated certificate renewal",
      "Security headers, rate limiting and request size limits",
      "Caching and compression configuration",
      "Zero-downtime deploy routing",
    ],
    useCases: [
      { title: "VPS application hosting", description: "One server running several apps behind a single proxy." },
      { title: "API protection", description: "Rate limits and size limits in front of a public API." },
      { title: "Static site delivery", description: "Serving a built frontend with caching headers." },
    ],
    advantages: [
      { title: "Efficiency", description: "Handles high concurrency with modest memory." },
      { title: "Flexibility", description: "Fine-grained routing and header control." },
      { title: "Stability", description: "Long track record in production." },
    ],
    considerations: [
      "Managed platforms (Vercel, Cloudflare, load balancers) often replace the need for Nginx.",
      "Configuration errors can expose services; changes should be reviewed and tested.",
    ],
    related: ["docker", "aws", "nodejs"],
    services: ["cloud-devops", "website-maintenance-support"],
    seo: {
      title: "Nginx Configuration & Hosting",
      description: "Nginx reverse proxy, HTTPS, security headers, caching and rate limiting for self-hosted Node.js and Python applications that need fast, secure delivery.",
    },
  },
  {
    slug: "vercel",
    name: "Vercel",
    category: "cloud",
    summary: "A frontend cloud for deploying Next.js and modern web apps with previews and global edge delivery.",
    website: "https://vercel.com",
    hero: {
      headline: "Vercel deployments with previews for every change",
      intro: "We deploy Next.js sites and apps to Vercel with separate environments, preview URLs and monitoring set up properly.",
    },
    overview: [
      "Vercel is a hosting platform built around frontend frameworks, especially Next.js. Each git push can create a preview deployment with its own URL, and production deploys roll out globally with instant rollback.",
      "It handles CDN caching, serverless functions, image optimization and environment variables, which removes most infrastructure work for web teams.",
    ],
    whyBusinesses: [
      { title: "Review before release", description: "Stakeholders check every change on a preview link before it goes live." },
      { title: "Minimal operations", description: "No servers to patch or scale." },
      { title: "Fast globally", description: "Static and cached content is served from locations near users." },
    ],
    capabilities: [
      "Production and preview environment setup",
      "Custom domains and DNS (including Cloudflare)",
      "Environment variable and secret management",
      "ISR and on-demand revalidation with CMS webhooks",
      "Analytics, Speed Insights and log monitoring",
    ],
    useCases: [
      { title: "Marketing website", description: "CMS-managed pages updated without redeploying." },
      { title: "SaaS frontend", description: "App and marketing site deployed from one repository." },
      { title: "Campaign microsites", description: "Short-lived sites launched quickly with preview approval." },
    ],
    advantages: [
      { title: "Git-based workflow", description: "Deploys follow branches and pull requests." },
      { title: "Instant rollback", description: "Previous deployments can be restored in seconds." },
      { title: "Next.js integration", description: "Framework features work without extra configuration." },
    ],
    considerations: [
      "Long-running processes and persistent WebSocket servers need a separate host.",
      "Usage-based pricing should be monitored for high-traffic or function-heavy apps.",
    ],
    related: ["nextjs", "github-actions", "supabase"],
    services: ["cloud-devops", "web-development", "web-application-development"],
    seo: {
      title: "Vercel Deployment Services",
      description: "Vercel deployment for Next.js sites and apps: preview environments, custom domains, secrets, ISR revalidation and monitoring configured from the start.",
    },
  },
  {
    slug: "github-actions",
    name: "GitHub Actions",
    category: "cloud",
    summary: "CI/CD built into GitHub for automated testing, checks and deployments on every change.",
    website: "https://github.com/features/actions",
    hero: {
      headline: "GitHub Actions pipelines that catch problems before users do",
      intro: "We automate linting, type checks, tests and deployments so every change is verified the same way.",
    },
    overview: [
      "GitHub Actions runs automated workflows when code changes: on pull requests, merges, schedules or manual triggers. Workflows are defined in YAML files stored in the repository, so the pipeline is versioned with the code.",
      "Typical pipelines lint and type-check code, run unit and end-to-end tests, scan dependencies, build artifacts and deploy to staging or production.",
    ],
    whyBusinesses: [
      { title: "Consistent quality gates", description: "Every change passes the same checks before merging." },
      { title: "Faster releases", description: "Automated deploys remove manual, error-prone steps." },
      { title: "Visibility", description: "Pass or fail status is visible on every pull request." },
    ],
    capabilities: [
      "CI pipelines for lint, type checks and tests",
      "Playwright end-to-end tests on pull requests",
      "Database migration checks and deploy workflows",
      "Dependency and secret scanning",
      "Scheduled jobs such as backups or reports",
    ],
    useCases: [
      { title: "Pull request checks", description: "Blocking merges when tests or type checks fail." },
      { title: "Staged deployments", description: "Automatic deploy to staging, approved promotion to production." },
      { title: "Nightly maintenance", description: "Scheduled dependency audits and link checks." },
    ],
    advantages: [
      { title: "Integrated", description: "Lives next to code, issues and reviews." },
      { title: "Reusable actions", description: "A large marketplace of prebuilt steps." },
      { title: "Matrix builds", description: "Test across multiple versions in parallel." },
    ],
    considerations: [
      "Heavy pipelines on private repositories consume paid minutes; caching keeps costs down.",
      "Third-party actions should be pinned to versions and reviewed for security.",
    ],
    related: ["docker", "vercel", "aws"],
    services: ["cloud-devops", "software-testing-qa"],
    seo: {
      title: "GitHub Actions CI/CD Setup",
      description: "GitHub Actions CI/CD: lint, type checks, unit and Playwright tests, dependency scanning and staged deployments that verify every change before release.",
    },
  },
];
