import type { EngagementModel, JobOpening, Point, ProcessStep, Testimonial } from "@/types/content";

export const engagementModels: EngagementModel[] = [
  {
    slug: "fixed-price",
    title: "Fixed price",
    summary: "An agreed scope, timeline and price before work starts.",
    description:
      "We turn your requirements into a written specification with acceptance criteria, estimate it, and commit to a price and a delivery schedule split into milestones. You know the total cost up front; changes to scope are handled through a short, written change request with its own estimate.",
    bestFor: [
      "Well-defined projects such as a company website, a landing-page system or a clearly specified MVP",
      "Budgets that must be approved in advance",
      "First projects with us, when you want a contained engagement",
    ],
    notIdealFor: [
      "Products whose requirements will change as you learn from users",
      "Open-ended R&D, such as AI features that need experimentation",
    ],
    howBillingWorks:
      "Payment is split across milestones (for example an advance, mid-project milestones and a final payment on acceptance). Each milestone has deliverables you review before it is invoiced.",
    typicalProjects: ["Business websites", "E-commerce launches", "Fixed-scope MVPs", "Integrations with a clear spec"],
  },
  {
    slug: "time-and-material",
    title: "Time & material",
    summary: "Pay for the time spent, with the freedom to change priorities every sprint.",
    description:
      "We work in short iterations against a prioritised backlog that you control. Each sprint starts with an agreed plan and ends with working software and a timesheet. Priorities can change between sprints without renegotiating a contract — which is exactly what evolving products need.",
    bestFor: [
      "Products that will evolve based on user feedback",
      "Ongoing improvement of an existing application",
      "AI and integration work where discovery happens during the build",
    ],
    notIdealFor: [
      "Situations that need a single fixed number before any work begins",
      "Very small one-off tasks (a fixed quote is simpler)",
    ],
    howBillingWorks:
      "Billed monthly or per sprint against logged hours at agreed rates, with a budget cap and burn-rate reporting so spend never surprises you.",
    typicalProjects: ["SaaS products", "Web application roadmaps", "AI features and automation", "Legacy modernisation"],
  },
  {
    slug: "dedicated-team",
    title: "Dedicated team",
    summary: "Engineers who work on your product full-time, as an extension of your team.",
    description:
      "You get a stable team allocated to your product, working in your tools and rituals, with technical oversight from our side. The team builds context over months, which is what long-lived products need. You can scale the team up or down with notice.",
    bestFor: [
      "Companies with a long-term product roadmap",
      "Teams that need extra capacity without hiring",
      "Products that require continuous development and support",
    ],
    notIdealFor: [
      "Short projects with a fixed end date",
      "Teams without someone to own product priorities",
    ],
    howBillingWorks:
      "A monthly fee per team member based on role and allocation, invoiced in advance, with a notice period for scaling changes.",
    typicalProjects: ["Ongoing product development", "Platform maintenance and support", "Scaling an in-house team"],
  },
];

export const processSteps: ProcessStep[] = [
  {
    number: "01",
    title: "Discovery & requirements",
    summary: "We learn the business problem before we talk about technology.",
    activities: ["Stakeholder interviews", "Current workflow and systems review", "Goals, constraints and success measures", "Risk and assumption log"],
    output: "Written brief with prioritised requirements",
  },
  {
    number: "02",
    title: "Planning & architecture",
    summary: "A technical plan sized to the problem — no more, no less.",
    activities: ["Solution architecture and data model", "Technology selection with trade-offs", "Estimate, milestones and delivery plan", "Security and compliance considerations"],
    output: "Architecture document, estimate and roadmap",
  },
  {
    number: "03",
    title: "UI/UX design",
    summary: "Flows and interfaces validated before they are built.",
    activities: ["User flows and information architecture", "Wireframes and interactive prototypes", "Visual design and component library", "Accessibility review"],
    output: "Approved prototype and design system",
  },
  {
    number: "04",
    title: "Development",
    summary: "Short iterations, working software you can review every sprint.",
    activities: ["Sprint planning against the backlog", "Code review on every change", "Continuous integration", "Staging environment for your review"],
    output: "Working increments on a staging URL",
  },
  {
    number: "05",
    title: "Testing & quality assurance",
    summary: "Quality is checked continuously, then once more before release.",
    activities: ["Automated unit and end-to-end tests", "Manual exploratory testing", "Cross-browser and device checks", "Performance and security checks"],
    output: "Test report and release candidate",
  },
  {
    number: "06",
    title: "Deployment",
    summary: "A calm, reversible launch with monitoring from minute one.",
    activities: ["Production infrastructure and environments", "Data migration where needed", "Monitoring, alerts and backups", "Launch checklist and rollback plan"],
    output: "Live product and handover documentation",
  },
  {
    number: "07",
    title: "Maintenance & improvement",
    summary: "Software keeps working because someone keeps looking after it.",
    activities: ["Security and dependency updates", "Bug fixes and small improvements", "Usage review and roadmap planning", "Optional ongoing development"],
    output: "Support agreement and improvement roadmap",
  },
];

export const differentiators: Point[] = [
  { title: "Tailored, not templated", description: "We start from your workflow and constraints. If an off-the-shelf tool fits better than custom code, we will say so." },
  { title: "Architecture that can grow", description: "Clear boundaries, typed interfaces and a data model designed for the next stage of your business, not just launch day." },
  { title: "Clean, maintainable code", description: "Code review on every change, automated tests on the critical paths and documentation another team could pick up." },
  { title: "Transparent process", description: "A shared backlog, a staging environment you can open any time and written weekly updates. No black boxes." },
  { title: "Security by default", description: "Server-side validation, least-privilege access, secrets kept out of the browser and dependencies kept current." },
  { title: "Performance as a feature", description: "Fast pages and responsive apps, measured against Core Web Vitals and real-device testing — not just a lab score." },
  { title: "Flexible engagement", description: "Fixed price, time & material or a dedicated team. We will recommend the model that fits your project, not the one that suits us." },
  { title: "Support after launch", description: "Maintenance plans, monitoring and a roadmap for what comes next. We plan for long relationships." },
];

export const principles: Point[] = [
  { title: "Say what is true", description: "We would rather lose a deal than overpromise. Estimates come with their assumptions; risks are raised early." },
  { title: "Own the outcome", description: "Shipping code is not the goal. Software that solves the problem it was built for is." },
  { title: "Leave it better documented", description: "Every project ends with documentation, credentials and knowledge you control." },
  { title: "Keep it simple", description: "The best architecture is the simplest one that meets the requirements — and can change when they do." },
];

export const mission =
  "To give growing businesses a software partner they can trust: one that understands the problem, builds it properly, and stays accountable after launch.";

export const vision =
  "A studio known internationally for software that lasts — measured by how long our clients keep working with us and how rarely they need to rebuild what we made.";

export type ScopedFaq = { scope: "general" | "contact" | "quote"; question: string; answer: string };

export const faqs: ScopedFaq[] = [
  {
    scope: "general",
    question: "How much does a project cost?",
    answer:
      "It depends on scope, complexity, integrations and the engagement model. A focused business website is a very different budget from a multi-role web application. After a short discovery call we send a written estimate with the assumptions behind it, so you can see exactly what drives the number and where it could be reduced.",
  },
  {
    scope: "general",
    question: "How long does development take?",
    answer:
      "Marketing websites typically take a few weeks; MVPs and web applications usually take a few months, depending on scope. Every estimate comes with a milestone plan, and you see working software on a staging environment throughout — not just at the end.",
  },
  {
    scope: "general",
    question: "Do you work with international clients?",
    answer:
      "Yes. We work remotely with businesses in the United States, United Kingdom, Canada, Australia, the UAE, Singapore and Europe. We overlap with your business hours for calls, and use your preferred tools for day-to-day communication.",
  },
  {
    scope: "general",
    question: "How will we communicate during the project?",
    answer:
      "You get a named point of contact, a shared project board, written weekly progress updates and a regular demo call. Urgent questions go through an agreed channel such as Slack, Teams or email, and we document decisions so nothing lives only in someone's memory.",
  },
  {
    scope: "general",
    question: "How do you choose the technology for my project?",
    answer:
      "We choose for your requirements, budget and long-term maintenance — not for novelty. We favour mature, well-supported tools with a large hiring pool, explain the trade-offs in writing, and will work with an existing stack when that is the better choice.",
  },
  {
    scope: "general",
    question: "Do you provide maintenance after launch?",
    answer:
      "Yes. We offer maintenance and support plans covering security updates, dependency upgrades, monitoring, bug fixes and small improvements, as well as ongoing development if you want to keep building.",
  },
  {
    scope: "general",
    question: "Who owns the code and the website?",
    answer:
      "You do. On full payment, ownership of the custom code, designs and content we create for you transfers to you. Repositories, hosting and third-party accounts are set up in your name or transferred at handover, together with documentation.",
  },
  {
    scope: "general",
    question: "Can you handle hosting and deployment?",
    answer:
      "Yes. We set up production hosting, domains, SSL, backups and monitoring on providers such as Vercel and AWS, preferably in accounts you own. If you already have infrastructure, we deploy to it.",
  },
  {
    scope: "general",
    question: "How does payment work?",
    answer:
      "Fixed-price projects are invoiced by milestone, usually starting with an advance. Time & material work is billed monthly or per sprint against logged time, and dedicated teams are billed monthly. We invoice in USD by default; other currencies can be agreed.",
  },
  {
    scope: "contact",
    question: "What happens after I send a message?",
    answer:
      "A founder reads every enquiry. We reply within one business day — usually with a few clarifying questions or a link to book a short call.",
  },
  {
    scope: "contact",
    question: "Will you sign an NDA?",
    answer: "Yes. We are happy to sign a mutual NDA before you share confidential details.",
  },
  {
    scope: "contact",
    question: "Is the first call free?",
    answer: "Yes. The discovery call is free and there is no obligation. Its purpose is to understand your project and tell you honestly whether we are a good fit.",
  },
  {
    scope: "quote",
    question: "What do I need to prepare for a quote?",
    answer:
      "A description of the problem, who will use the product, any examples you like, and your timeline and budget range. Documents, wireframes or an existing product help, but none are required.",
  },
  {
    scope: "quote",
    question: "What if I am not sure about my budget?",
    answer:
      "Choose “Not sure yet”. We will suggest options at different budgets so you can decide what to build first.",
  },
];

/** Real, approved testimonials only. Empty until clients provide them. */
export const testimonials: Testimonial[] = [];

/** Open roles. Empty means the careers page shows its empty state. */
export const jobOpenings: JobOpening[] = [];
