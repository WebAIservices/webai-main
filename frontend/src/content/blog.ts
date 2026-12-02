import { siteConfig } from "@agency/shared/config/site";
import type { Author, BlogPost } from "@/types/content";

export const authors: Author[] = [
  {
    slug: "tessera-editorial",
    name: `${siteConfig.name} Editorial`,
    role: "Engineering & strategy notes",
    bio: `Practical notes from the ${siteConfig.name} team on planning, building and running software projects.`,
  },
];

const costPost = `Most people who ask "how much will this cost?" are really asking two questions: what drives the price, and how can I control it. A quote is only useful if you understand what is inside it. This guide explains the factors that move the cost of a custom web application up or down, and how to set a budget you can defend.

## Cost is mostly time

Custom software is priced on effort. Whether you pay a fixed price or an hourly rate, the number reflects how many hours of design, engineering, testing and project management a team expects to spend. Hosting, licenses and third-party services matter, but for most projects they are small compared to the build itself.

So the useful question is not "what does an app cost?" but "what makes this particular app take more or less time?"

## The factors that matter most

### 1. Number of distinct user roles

Every type of user, such as customers, staff, admins or partners, needs its own screens, permissions and edge cases. An app with one user type is far simpler than one where three roles see different data and can do different things. Permissions also have to be tested carefully, because mistakes there are security problems.

### 2. Workflows, not screens

Counting screens is a poor estimate. What matters is the logic behind them. A "booking" screen can be a simple form, or it can involve availability rules, deposits, cancellations, reminders and refunds. When you describe your project, describe what happens step by step, including what happens when things go wrong.

### 3. Integrations

Connecting to payment providers, CRMs, accounting tools, maps, email services or your existing systems adds work. Well-documented APIs are predictable. Older systems, unclear documentation or the lack of a test environment add risk, and risk adds cost.

### 4. Data and migration

If you are replacing an existing system, the data has to move. Cleaning, mapping and verifying records from spreadsheets or a legacy database often takes longer than expected and is easy to underestimate.

### 5. Design depth

A clean interface built from a proven component library is efficient. A fully bespoke visual identity with custom illustrations and motion takes longer. Both are valid; they serve different goals.

### 6. Quality, security and compliance requirements

Automated tests, accessibility, audit logs, data protection requirements and performance targets all take time to do properly. They are not optional extras for serious products, but their depth should match the risk of the product.

### 7. Uncertainty

The less defined the project, the wider the estimate. That is not padding; it reflects genuine unknowns. A short discovery phase is usually the cheapest way to narrow the range.

## Costs people forget

- **Hosting and services:** servers or platforms, databases, email delivery, file storage and monitoring.
- **Third-party licenses:** paid APIs, maps, search or AI model usage, often billed by volume.
- **App store accounts** if you are building mobile apps.
- **Maintenance:** security updates, dependency upgrades and small fixes after launch.
- **Your own time:** someone on your side needs to answer questions, review work and make decisions.

## How to set a budget you can defend

1. **Write down the outcome you need.** "Customers can book and pay for a service without calling us" is more useful than a feature list.
2. **Separate must-haves from nice-to-haves.** Be honest. The first release should prove the core value.
3. **Ask for a range, then a phased plan.** A good partner will explain what drives the low and high ends and what a first phase could include.
4. **Keep a contingency.** Even well-run projects meet surprises. Keeping a portion of the budget in reserve lets you respond without stopping work.
5. **Plan for life after launch.** Budget for maintenance and improvements from the start.

## Questions to ask any development partner

- What assumptions is this estimate based on?
- Which parts carry the most risk, and why?
- What happens if the scope changes during the project?
- Who owns the code, designs and infrastructure accounts?
- How will we see progress, and how often?

## A note on cheap quotes

A quote much lower than others usually means something is missing: testing, project management, design, or a realistic view of the integrations. Compare quotes by what is included, not just the total.

## Where to start

If you are unsure what your project should cost, start with a short scoping conversation. Describe the problem, who uses the system and what it needs to connect to. A clear brief is the single biggest factor in getting an accurate estimate, and it costs nothing to write one.`;

const ragPost = `Large language models can write, summarize and answer questions fluently. Ask one about your company's refund policy, your product catalog or last quarter's internal procedures, though, and it will either refuse or, worse, make something up. Retrieval-augmented generation, usually shortened to RAG, is the most common way to fix that. This article explains what RAG is, when it is the right choice, and how to judge whether a RAG system is actually working.

## What RAG is, in plain terms

A language model only knows what it learned during training. It has never seen your internal documents. RAG gives the model the relevant information at the moment it answers.

The process has two parts:

1. **Retrieval.** When a user asks a question, the system searches your content (policies, manuals, tickets, product data) and picks the passages most likely to contain the answer.
2. **Generation.** Those passages are passed to the model along with the question, and the model writes an answer based on them, ideally citing where each part came from.

Think of it as an open-book exam. The model is the student; retrieval hands it the right pages.

## Why not just train the model on your data?

Fine-tuning a model on your documents sounds appealing, but it has drawbacks for most knowledge tasks:

- Your content changes. Retraining every time a policy is updated is slow and costly.
- Fine-tuned models still cannot reliably cite sources, so answers are hard to verify.
- Access control is difficult. You cannot easily stop a fine-tuned model from revealing something a particular user should not see.

With RAG, updating knowledge means updating the documents. Permissions can be enforced at the retrieval step, so users only get answers drawn from content they are allowed to see. Fine-tuning still has a place, for example teaching a model a specific style or format, but it is rarely the first tool for "answer questions from our knowledge."

## When RAG is a good fit

RAG works well when:

- The answers exist somewhere in your content.
- The content is reasonably well written and up to date.
- Users ask questions in natural language rather than navigating menus.
- Being able to show the source matters, for trust or compliance.

Typical examples include internal knowledge assistants for support or operations teams, customer-facing help assistants that answer from documentation, search over contracts or technical manuals, and drafting tools that need to quote company-approved wording.

## When it is not

RAG is not the answer when:

- **The information is not written down.** Retrieval cannot find knowledge that lives in people's heads.
- **The question needs calculation over structured data.** "What was revenue by region last month?" is a database query, not a document search. A better approach is letting the model generate or call a query against your data, with safeguards.
- **The content is contradictory or stale.** A RAG system will faithfully surface the mess. Cleaning the source content is often the real project.
- **A simple search or FAQ would do.** If users ask a small set of predictable questions, a well-organized FAQ is cheaper and more reliable.

## What makes a RAG system good

Most of the quality comes from the unglamorous parts.

### Content preparation

Documents need to be split into sensible chunks, with headings, dates and permissions kept as metadata. Poor chunking is the most common reason a system retrieves the wrong passage.

### Retrieval quality

Modern systems typically combine semantic search, which uses embeddings stored in a vector database, with traditional keyword search, then re-rank the results. If retrieval brings back the wrong passages, no model can produce the right answer.

### Grounded answers

The prompt should instruct the model to answer only from the supplied passages, to say when it does not know, and to cite its sources. Users should be able to click through to the original document.

### Access control

Retrieval must respect the same permissions as your existing systems. This is a design requirement, not an afterthought.

## How to evaluate it before you trust it

Do not judge a RAG system by a demo. Build a test set instead:

1. Collect real questions your users ask, along with the correct answers and the documents that contain them.
2. Measure **retrieval**: does the system find the right documents for each question?
3. Measure **answer quality**: is the answer correct, complete and supported by the cited sources?
4. Include questions that should **not** be answered, to check the system declines rather than guesses.
5. Re-run the test set whenever you change content, prompts or models.

Once live, log questions (with appropriate privacy controls), review answers users flag as wrong, and feed those back into the test set.

## Costs and running considerations

A RAG system has ongoing costs: model usage, which scales with traffic and answer length; vector storage; and the work of keeping content current. It also needs monitoring, because model providers update their models and behavior can shift. Budget for evaluation and maintenance, not just the initial build.

## A sensible first project

Start narrow. Pick one team, one body of content and one clear job, such as helping support agents find the right policy. Build the evaluation set first, ship a pilot to a small group, and expand only when the numbers and the feedback justify it. A focused assistant that is right most of the time and honest when it is unsure is far more valuable than a broad one nobody trusts.`;

const engagementPost = `Two projects with the same scope can go very differently depending on how the work is contracted. The engagement model decides who carries the risk of change, how you are billed and how much control you have day to day. Most development partners offer three models: fixed price, time and material, and a dedicated team. Here is how to choose.

## Fixed price

You agree on a defined scope, a price and a timeline before work starts. The partner carries the risk of the work taking longer than estimated.

### When it works well

- The scope is clear and unlikely to change, for example a marketing website with agreed pages and features.
- You need budget certainty, perhaps for internal approval or a grant.
- The project is small to medium in size.

### What to watch for

- **Change requests.** Anything outside the agreed scope is a change, and changes are priced separately. That is fair, but it means you need a precise specification up front.
- **Built-in contingency.** Because the partner carries the risk, the price includes a buffer for it.
- **Less flexibility.** If you learn something mid-project and want to change direction, the contract can feel rigid.

### How to make it succeed

Invest in the specification. A short paid discovery phase that produces wireframes, a feature list with acceptance criteria and technical decisions makes a fixed price much more reliable for both sides.

## Time and material

You pay for the time actually spent, usually at agreed hourly or daily rates, often with regular invoices and an estimate for the work ahead.

### When it works well

- The scope is likely to evolve as you learn from users.
- You are building a product rather than a fixed deliverable.
- You want to adjust priorities every sprint.

### What to watch for

- **Budget visibility.** You carry more of the cost risk, so you need transparent reporting on hours, progress and remaining budget.
- **Prioritization discipline.** Flexibility is only valuable if someone on your side makes clear decisions about what matters most.

### How to make it succeed

Agree on a budget ceiling or monthly cap, a regular demo cadence and a shared backlog. Review spend against progress every sprint, not at the end.

## Dedicated team

You reserve a team, such as developers, a designer or a QA engineer, who work on your product over months. You typically pay a monthly fee per person, and you direct the work much like an in-house team.

### When it works well

- You have a long-term roadmap and continuous work.
- You want to extend an existing team without hiring.
- You need people who build deep knowledge of your product.

### What to watch for

- **Management time.** A dedicated team needs clear direction. Without a product owner on your side, momentum drops.
- **Ramp-up.** Expect a period where the team learns your domain and codebase.
- **Commitment.** These arrangements usually have a minimum term and a notice period.

### How to make it succeed

Treat the team as part of your company: include them in planning, give them access to users and context, and agree on working hours that overlap with yours.

## A quick way to decide

Ask yourself three questions:

1. **How well do I know what I need?** Very well points to fixed price. Roughly points to time and material.
2. **How long will the work continue?** A few weeks or months suits fixed price or time and material. Ongoing work suits a dedicated team.
3. **How much do I want to direct the work day to day?** Minimal involvement suits fixed price. Active involvement suits time and material or a dedicated team.

## Mixing models

You do not have to pick one forever. A common pattern:

1. A **fixed-price discovery phase** to define the product and estimate it properly.
2. A **fixed-price or time-and-material build** of the first release.
3. A **dedicated team or maintenance retainer** after launch for improvements and support.

This keeps early risk low and gives you flexibility once the product is live.

## Contract points that matter in every model

- **Ownership:** you should own the code, designs and accounts once invoices are paid.
- **Access:** you should have access to the repository and hosting accounts throughout.
- **Communication:** agree on who your contact is, how often you meet and how progress is reported.
- **Exit:** understand the notice period and what handover looks like if you part ways.

## The bottom line

No model is best in general. Fixed price suits clarity, time and material suits learning, and a dedicated team suits continuity. A trustworthy partner will tell you which one fits your situation, even when it is not the most profitable option for them.`;

const mvpPost = `A minimum viable product is the smallest thing you can build that tests whether your idea solves a real problem for real people. In practice, most MVPs are not minimal. They grow features until launch slips, the budget runs out and the core question still has not been answered. This guide is a practical way to scope an MVP that ships.

## Start with the assumption, not the features

Every product rests on a few assumptions. Write down the riskiest one, the belief that, if wrong, makes the whole idea fail. For example:

- "Small clinics will pay for online booking if it reduces no-shows."
- "Recruiters will use a shared coding environment instead of a take-home test."
- "Restaurant owners will move repeat customers to their own ordering site."

Your MVP exists to test that assumption. Every feature should be judged by whether it helps you test it.

## Define the one job

Describe the single job the user hires your product to do, in one sentence. Then write the shortest path through the product that completes that job:

1. The user arrives and understands what the product does.
2. They sign up or start without friction.
3. They complete the core action.
4. They get the result they came for.

Anything not on that path is a candidate for later.

## Sort features honestly

Make a list of every feature you have in mind and sort each into one of three groups:

- **Must have:** without it, the core job cannot be done or the assumption cannot be tested.
- **Should have later:** valuable, but the first users can live without it.
- **Fake it or do it manually:** the user needs the outcome, but you can deliver it by hand at first.

The third group is the most powerful. An admin approving signups by hand, a weekly report emailed manually, or a "contact us" button instead of self-serve billing can save weeks of development while you learn.

## Things you should not skip

Minimal does not mean careless. Some foundations are cheap early and expensive later:

- **Authentication and permissions** done properly, using a proven provider.
- **A sensible data model,** because migrating messy data later is painful.
- **Basic security:** input validation, secrets kept out of code, and HTTPS everywhere.
- **Analytics on the core path,** so you can see where users drop off.
- **Error monitoring,** so you know when something breaks before users tell you.
- **Deployment you can repeat,** so releasing a fix is routine rather than risky.

## Things you usually can skip

- Complex admin dashboards, when a database tool will do for now.
- Multiple pricing tiers, when one plan or a manual invoice works.
- Native apps for both platforms, when a responsive web app can test the idea.
- Extensive settings and customization.
- Automated handling of rare edge cases you can resolve by hand.

## Choose a pragmatic stack

Pick mainstream, well-supported technology that your team knows and that is easy to hire for. For many web MVPs that means a modern framework such as Next.js with a managed database and authentication service. Managed services reduce the infrastructure you have to run. Avoid choosing a technology mainly because it is new.

## Time-box the build

Set a fixed window for the first release and adjust scope to fit it, rather than the other way round. Short iterations with a working demo at the end of each keep the project honest. If something turns out bigger than expected, cut or simplify rather than extend.

## Plan how you will learn

Before you launch, decide:

- **Who** the first users are and how you will reach them.
- **What** you will measure, for example activation, repeat usage or willingness to pay.
- **What result** would confirm or reject your assumption.
- **How** you will collect qualitative feedback, such as short calls with early users.

An MVP without a learning plan is just a small product.

## A worked example

Imagine a platform for mock technical interviews. The riskiest assumption is that candidates and interviewers will use a shared live coding session instead of video calls with a separate editor.

- **Must have:** create a room, invite a second person, edit code together in real time, run the code.
- **Should have later:** a problem library, interview history, ratings.
- **Manual at first:** matching candidates with interviewers by email.
- **Do not skip:** sign-in, sandboxed code execution with rate limits, error monitoring.

That scope tests the core assumption with a fraction of the full feature list.

## After launch

Expect to change direction. Review the data and feedback regularly, fix what blocks the core path first, and only then add the features you postponed. The goal of an MVP is not to be finished; it is to tell you what to build next with confidence.`;

export const posts: BlogPost[] = [
  {
    slug: "custom-web-application-cost",
    title: "What actually drives the cost of a custom web application",
    excerpt: "Custom software is priced on effort. Here are the factors that move that effort up or down, the costs people forget, and how to set a budget you can defend.",
    category: "product",
    tags: ["budgeting", "web applications", "planning"],
    author: "tessera-editorial",
    publishedAt: "2026-08-18",
    body: costPost,
    seo: {
      title: "What Drives the Cost of a Custom Web Application",
      description: "The real factors behind custom web application pricing, the costs people forget, and a practical way to set and defend a software development budget.",
    },
  },
  {
    slug: "rag-explained-for-business-leaders",
    title: "RAG explained for business leaders: when it fits and how to evaluate it",
    excerpt: "Retrieval-augmented generation lets AI answer from your own content. Here is when it is the right choice, when it is not, and how to test it before you trust it.",
    category: "ai",
    tags: ["RAG", "AI", "LLMs", "evaluation"],
    author: "tessera-editorial",
    publishedAt: "2026-09-22",
    body: ragPost,
    seo: {
      title: "RAG Explained for Business Leaders",
      description: "A plain-language guide to retrieval-augmented generation: what it is, when it fits your business, when it does not, and how to evaluate a RAG system.",
    },
  },
  {
    slug: "fixed-price-vs-time-and-material-vs-dedicated-team",
    title: "Fixed price, time and material, or a dedicated team?",
    excerpt: "The engagement model decides who carries the risk of change and how much control you have. A practical guide to choosing the right one for your project.",
    category: "product",
    tags: ["engagement models", "contracts", "outsourcing"],
    author: "tessera-editorial",
    publishedAt: "2026-10-14",
    body: engagementPost,
    seo: {
      title: "Fixed Price vs Time & Material vs Dedicated Team",
      description: "How fixed price, time and material and dedicated team engagements differ, when each works best, and the contract points that matter in all three.",
    },
  },
  {
    slug: "practical-mvp-scoping-guide",
    title: "A practical guide to scoping an MVP that actually ships",
    excerpt: "Most MVPs are not minimal. Start from your riskiest assumption, cut to the one job, and keep the foundations that are cheap now and expensive later.",
    category: "engineering",
    tags: ["MVP", "startups", "product strategy"],
    author: "tessera-editorial",
    publishedAt: "2026-11-10",
    body: mvpPost,
    seo: {
      title: "A Practical MVP Scoping Guide",
      description: "How to scope a minimum viable product that ships: test your riskiest assumption, cut features honestly and keep the foundations you should not skip.",
    },
  },
];
