import type { Technology } from "@/types/content";

export const aiTechnologies: Technology[] = [
  {
    slug: "large-language-models",
    name: "Large Language Models",
    category: "ai",
    summary: "Models that read and write natural language, applied to drafting, extraction, classification and assistance.",
    website: "https://en.wikipedia.org/wiki/Large_language_model",
    hero: {
      headline: "Large language models applied to real business tasks",
      intro: "We pick the right model for the job, connect it to your data and wrap it in the checks that make it dependable.",
    },
    overview: [
      "Large language models (LLMs) are trained on large amounts of text and can summarize, extract structured data, classify, translate, draft and answer questions. Providers include OpenAI, Anthropic, Google and open-weight models that can be self-hosted.",
      "On their own, models can be wrong with confidence and know nothing about your business. Useful systems combine them with your data (retrieval), structured outputs, guardrails, human review where stakes are high, and evaluation to measure quality over time.",
    ],
    whyBusinesses: [
      { title: "Handle unstructured text", description: "Emails, documents and tickets become structured, searchable data." },
      { title: "Speed up routine writing", description: "First drafts of replies, summaries and reports in seconds." },
      { title: "Better self-service", description: "Customers and staff get answers from your own knowledge base." },
    ],
    capabilities: [
      "Model selection by cost, latency, quality and data policy",
      "Structured output extraction with schema validation",
      "Prompt design with versioning and regression tests",
      "Evaluation datasets to measure accuracy",
      "Guardrails, content filtering and human-in-the-loop review",
      "Usage monitoring and cost controls",
    ],
    useCases: [
      { title: "Inbox triage", description: "Classifying incoming requests and routing them with a suggested reply." },
      { title: "Document extraction", description: "Pulling fields from contracts or invoices into a database." },
      { title: "Code assistance", description: "Explaining and fixing code inside a developer tool." },
    ],
    advantages: [
      { title: "General capability", description: "One model handles many language tasks without custom training." },
      { title: "Rapid prototyping", description: "Ideas can be tested in days, then hardened." },
      { title: "Provider choice", description: "Hosted APIs or self-hosted open models depending on privacy needs." },
    ],
    considerations: [
      "Tasks with exact rules, such as calculations or validation, are better handled by ordinary code.",
      "Sensitive data needs a provider and configuration that meet your privacy obligations.",
    ],
    related: ["openai-api", "rag", "langchain", "vector-databases"],
    services: ["ai-development", "generative-ai-solutions", "ai-chatbot-development"],
    seo: {
      title: "LLM Integration & Development",
      description: "Large language model development: model selection, structured extraction, prompt testing, evaluation and guardrails that make AI dependable for real business work.",
    },
  },
  {
    slug: "langchain",
    name: "LangChain",
    category: "ai",
    summary: "An open-source framework with building blocks for LLM applications: models, retrievers, tools and prompts.",
    website: "https://www.langchain.com",
    hero: {
      headline: "LangChain applications with clear, testable building blocks",
      intro: "We use LangChain where its integrations save time, and keep the core logic simple enough to debug.",
    },
    overview: [
      "LangChain provides standard interfaces for chat models, embeddings, vector stores, document loaders, retrievers and tools, available in Python and JavaScript. Swapping a model provider or vector store becomes a configuration change rather than a rewrite.",
      "Its value is the integration catalog and common patterns. We use it selectively, combined with tracing tools such as LangSmith or OpenTelemetry, so each step of a chain can be inspected and evaluated.",
    ],
    whyBusinesses: [
      { title: "Provider flexibility", description: "Change model vendors without rebuilding the application." },
      { title: "Integrations ready", description: "Loaders and connectors for common data sources." },
      { title: "Shared patterns", description: "Well-known structures for retrieval and tool use speed up delivery." },
    ],
    capabilities: [
      "Document loaders and text splitting pipelines",
      "Retrieval chains over vector stores",
      "Tool-calling assistants connected to business APIs",
      "Tracing and evaluation of chain steps",
      "Python and TypeScript implementations",
    ],
    useCases: [
      { title: "Knowledge assistant", description: "Answering staff questions from policies and manuals." },
      { title: "Multi-source ingestion", description: "Loading PDFs, web pages and databases into one index." },
      { title: "Model comparison", description: "Testing several providers on the same task before choosing." },
    ],
    advantages: [
      { title: "Integration breadth", description: "Many models, stores and loaders supported." },
      { title: "Composable", description: "Steps combine into pipelines that can be tested individually." },
      { title: "Active ecosystem", description: "Frequent updates and community examples." },
    ],
    considerations: [
      "For a single, simple model call, using the provider SDK directly is clearer.",
      "Abstractions change frequently; we pin versions and keep custom logic outside the framework.",
    ],
    related: ["langgraph", "rag", "vector-databases", "python"],
    services: ["rag-applications", "ai-development", "ai-chatbot-development"],
    seo: {
      title: "LangChain Development Services",
      description: "LangChain development in Python and TypeScript: document pipelines, retrieval chains, tool-calling assistants and tracing for testable LLM applications.",
    },
  },
  {
    slug: "langgraph",
    name: "LangGraph",
    category: "ai",
    summary: "A framework for stateful, multi-step AI agents modeled as graphs with control and human review.",
    website: "https://www.langchain.com/langgraph",
    hero: {
      headline: "LangGraph agents with explicit control over every step",
      intro: "Agents need structure to be trustworthy. We use LangGraph to define each step, decision and approval point explicitly.",
    },
    overview: [
      "LangGraph models an AI workflow as a graph of steps with shared state. Each node might call a model, a tool or ordinary code, and edges decide what happens next, including loops, retries and branches.",
      "Built-in persistence lets long-running agents pause and resume, and human-in-the-loop checkpoints let a person approve actions before they happen. That makes agent behavior easier to predict, debug and audit than a free-running loop.",
    ],
    whyBusinesses: [
      { title: "Predictable automation", description: "The allowed paths are defined, so agents can't wander." },
      { title: "Human approval", description: "Sensitive actions wait for a person to confirm." },
      { title: "Durable workflows", description: "Processes can run over hours or days and resume after interruptions." },
    ],
    capabilities: [
      "Multi-step agents with tool use",
      "Approval checkpoints before external actions",
      "Persistent state and resumable runs",
      "Multi-agent workflows with defined handoffs",
      "Tracing and evaluation of agent decisions",
    ],
    useCases: [
      { title: "Lead research agent", description: "Gathering public company information and drafting outreach for review." },
      { title: "Support resolution workflow", description: "Diagnosing an issue, proposing a fix and escalating when unsure." },
      { title: "Document review pipeline", description: "Extracting, checking and flagging documents for human sign-off." },
    ],
    advantages: [
      { title: "Explicit control flow", description: "Branches and loops are visible in code." },
      { title: "State management", description: "Context persists across steps and sessions." },
      { title: "Debuggability", description: "Each step can be traced and replayed." },
    ],
    considerations: [
      "Many tasks need a single model call or a simple pipeline, not an agent.",
      "Agents that take real actions need careful permissions and testing before launch.",
    ],
    related: ["langchain", "large-language-models", "openai-api"],
    services: ["ai-agents", "business-process-automation", "ai-development"],
    seo: {
      title: "LangGraph AI Agent Development",
      description: "LangGraph agent development with explicit steps, human approval checkpoints, persistent state and tracing for AI automation you can predict and audit.",
    },
  },
  {
    slug: "vector-databases",
    name: "Vector Databases",
    category: "ai",
    summary: "Storage and search for embeddings, the backbone of semantic search and retrieval-augmented AI.",
    website: "https://en.wikipedia.org/wiki/Vector_database",
    hero: {
      headline: "Vector search that finds meaning, not just keywords",
      intro: "We design embedding pipelines and choose the vector store that fits your scale, from pgvector to dedicated services.",
    },
    overview: [
      "A vector database stores embeddings: lists of numbers that represent the meaning of text, images or other content. Searching for the nearest vectors finds content that is semantically similar, even when the words differ.",
      "Options range from pgvector inside PostgreSQL to dedicated services such as Pinecone, Weaviate or Qdrant. Quality depends less on the store than on chunking, embedding model choice, metadata filtering and combining vector search with keyword search.",
    ],
    whyBusinesses: [
      { title: "Better search", description: "Customers and staff find answers even with imprecise wording." },
      { title: "Foundation for AI", description: "Supplies relevant context to language models." },
      { title: "Recommendations", description: "Similar products, articles or tickets surfaced automatically." },
    ],
    capabilities: [
      "Embedding pipelines with chunking strategies",
      "pgvector setup inside existing PostgreSQL",
      "Dedicated vector services when scale requires",
      "Hybrid search combining keywords and vectors",
      "Metadata filtering and access control on results",
    ],
    useCases: [
      { title: "Support knowledge search", description: "Finding the right help article from a customer's description." },
      { title: "Similar item recommendations", description: "Related products or content based on meaning." },
      { title: "Duplicate detection", description: "Spotting near-identical tickets or records." },
    ],
    advantages: [
      { title: "Semantic matching", description: "Understands synonyms and paraphrase." },
      { title: "Fits existing stacks", description: "pgvector keeps vectors next to business data." },
      { title: "Scales up", description: "Dedicated stores handle very large collections." },
    ],
    considerations: [
      "Exact lookups, such as order numbers, are better served by ordinary indexes or keyword search.",
      "A separate vector service adds cost and sync complexity; pgvector is often enough.",
    ],
    related: ["rag", "postgresql", "langchain", "openai-api"],
    services: ["rag-applications", "ai-development"],
    seo: {
      title: "Vector Database & Semantic Search",
      description: "Vector database development: embedding pipelines, pgvector or dedicated stores, hybrid search and filtering for accurate semantic search and RAG systems.",
    },
  },
  {
    slug: "openai-api",
    name: "OpenAI API",
    category: "ai",
    summary: "Access to OpenAI's language, vision, speech and embedding models for production applications.",
    website: "https://platform.openai.com",
    hero: {
      headline: "OpenAI API integrations built for production",
      intro: "We integrate OpenAI models with structured outputs, streaming, cost controls and fallbacks, not just a prompt in a text box.",
    },
    overview: [
      "The OpenAI API provides hosted models for text generation, reasoning, vision, speech and embeddings. Features such as structured outputs, function calling and streaming make it practical to build reliable product features on top.",
      "Production use requires more than calling an endpoint: rate limit handling, retries, timeouts, input and output validation, data handling settings, logging and cost monitoring. We also design so that another provider can be swapped in if needed.",
    ],
    whyBusinesses: [
      { title: "Capable models", description: "Strong general performance across many language tasks." },
      { title: "Managed infrastructure", description: "No GPUs or model hosting to operate." },
      { title: "Rich features", description: "Structured outputs, tools, vision and speech in one platform." },
    ],
    capabilities: [
      "Structured outputs validated against JSON schemas",
      "Function calling connected to your APIs",
      "Streaming chat interfaces",
      "Embeddings for search and RAG",
      "Retries, timeouts and provider fallbacks",
      "Usage dashboards and spend limits",
    ],
    useCases: [
      { title: "AI writing assistant", description: "Drafting product descriptions or replies in your brand voice." },
      { title: "Data extraction", description: "Turning documents or images into structured records." },
      { title: "Conversational interface", description: "A chat assistant that can look up orders through tools." },
    ],
    advantages: [
      { title: "Fast integration", description: "Mature SDKs for Python and TypeScript." },
      { title: "Multimodal", description: "Text, image and audio inputs." },
      { title: "Continuous improvement", description: "Newer models become available without infrastructure changes." },
    ],
    considerations: [
      "Strict data residency or on-premise requirements may call for self-hosted open models.",
      "Model updates can change behavior; we keep evaluation tests to catch regressions.",
    ],
    related: ["large-language-models", "rag", "vector-databases", "langchain"],
    services: ["ai-development", "generative-ai-solutions", "ai-chatbot-development"],
    seo: {
      title: "OpenAI API Integration Services",
      description: "OpenAI API integration with structured outputs, function calling, streaming, embeddings, retries and cost controls for AI features ready for production.",
    },
  },
  {
    slug: "rag",
    name: "RAG",
    category: "ai",
    summary: "Retrieval-augmented generation: grounding AI answers in your own documents and data, with sources.",
    website: "https://en.wikipedia.org/wiki/Retrieval-augmented_generation",
    hero: {
      headline: "RAG systems that answer from your data and show their sources",
      intro: "We build retrieval-augmented generation pipelines with careful chunking, hybrid search and evaluation, so answers are grounded and checkable.",
    },
    overview: [
      "Retrieval-augmented generation (RAG) gives a language model relevant excerpts from your own content at question time. Documents are split into chunks, converted to embeddings and indexed; when a user asks something, the most relevant chunks are retrieved and passed to the model with instructions to answer from them and cite sources.",
      "Most RAG quality problems come from retrieval, not the model: poor chunking, missing metadata, outdated documents or no evaluation. A dependable system includes ingestion pipelines that stay in sync, hybrid keyword and vector search, reranking, access control on results and a test set of real questions to measure accuracy.",
    ],
    whyBusinesses: [
      { title: "Answers from your knowledge", description: "Responses reflect your policies, products and documents." },
      { title: "Verifiable", description: "Citations let users check where an answer came from." },
      { title: "Always current", description: "Update the documents and answers update, without retraining." },
    ],
    capabilities: [
      "Document ingestion from PDFs, sites, wikis and databases",
      "Chunking and metadata strategies per content type",
      "Hybrid search with reranking",
      "Permission-aware retrieval",
      "Evaluation sets measuring retrieval and answer accuracy",
      "Citation display and feedback capture",
    ],
    useCases: [
      { title: "Internal knowledge assistant", description: "Staff ask questions across handbooks, SOPs and past projects." },
      { title: "Customer support assistant", description: "Answers grounded in help center articles, with handoff to humans." },
      { title: "Contract and policy Q&A", description: "Finding relevant clauses across many documents." },
    ],
    advantages: [
      { title: "No model training", description: "Works with your data without fine-tuning." },
      { title: "Lower hallucination risk", description: "Answers are constrained to retrieved content." },
      { title: "Access control", description: "Users only retrieve documents they are allowed to see." },
    ],
    considerations: [
      "If the source documents are inaccurate or contradictory, answers will be too; content cleanup often comes first.",
      "Questions that need calculations over structured data are better served by SQL or analytics tools.",
    ],
    related: ["vector-databases", "large-language-models", "langchain", "postgresql"],
    services: ["rag-applications", "ai-chatbot-development", "ai-development"],
    seo: {
      title: "RAG Development Services",
      description: "Retrieval-augmented generation development: document ingestion, chunking, hybrid search, permission-aware retrieval and evaluation for grounded AI answers.",
    },
  },
];
