import type { Technology } from "@/types/content";

export const databaseTechnologies: Technology[] = [
  {
    slug: "postgresql",
    name: "PostgreSQL",
    category: "database",
    summary: "The reliable, open-source relational database for transactional business data, now also a capable vector store.",
    website: "https://www.postgresql.org",
    hero: {
      headline: "PostgreSQL data models designed for correctness and growth",
      intro: "PostgreSQL is our default database for business systems. We design schemas, indexes and security policies that hold up as data grows.",
    },
    overview: [
      "PostgreSQL is a mature, open-source relational database known for correctness. It supports ACID transactions, foreign keys, constraints and rich SQL, so business rules can be enforced at the data layer, not just in application code.",
      "It is also flexible: JSONB columns store semi-structured data, row-level security enforces per-user access inside the database, and extensions such as pgvector add vector similarity search for AI features without a separate system.",
    ],
    whyBusinesses: [
      { title: "Data integrity", description: "Transactions and constraints prevent half-written orders and inconsistent records." },
      { title: "No licensing costs", description: "Open source and supported by every major cloud provider." },
      { title: "One database, many jobs", description: "Relational data, JSON, full-text search and vectors in one place." },
    ],
    capabilities: [
      "Normalized schema design with constraints and indexes",
      "Row-level security policies for multi-tenant and role-based access",
      "Query performance tuning with EXPLAIN analysis",
      "Versioned migrations and safe zero-downtime changes",
      "pgvector embeddings for semantic search and RAG",
      "Backups, replication and managed hosting (Supabase, RDS, Neon)",
    ],
    useCases: [
      { title: "CRM and operations data", description: "Leads, clients, projects and payments with enforced relationships." },
      { title: "Multi-tenant SaaS", description: "Tenant isolation enforced in the database with row-level security." },
      { title: "Semantic search", description: "Storing embeddings next to business data for AI retrieval." },
    ],
    advantages: [
      { title: "Standards-compliant SQL", description: "Powerful queries, window functions and CTEs for reporting." },
      { title: "Extensible", description: "Extensions add vectors, geospatial (PostGIS), scheduling and more." },
      { title: "Proven reliability", description: "Decades of production use across industries." },
    ],
    considerations: [
      "Extremely high write volumes of loosely structured events may suit a specialized store.",
      "Schema changes need planning; we use migrations so they are reviewed and repeatable.",
    ],
    related: ["supabase", "redis", "django", "vector-databases"],
    services: ["custom-software-development", "saas-development", "cloud-devops", "rag-applications"],
    seo: {
      title: "PostgreSQL Development & Consulting",
      description: "PostgreSQL schema design, row-level security, query tuning, migrations and pgvector search for business systems that need correct, scalable data.",
    },
  },
  {
    slug: "mongodb",
    name: "MongoDB",
    category: "database",
    summary: "A document database for flexible, fast-evolving data models and JSON-heavy applications.",
    website: "https://www.mongodb.com",
    hero: {
      headline: "MongoDB for flexible data that changes shape quickly",
      intro: "We use MongoDB when data is naturally document-shaped and the model is still evolving, with indexes and validation that keep it disciplined.",
    },
    overview: [
      "MongoDB stores data as JSON-like documents rather than rows and tables. Related data that is read together can live in one document, which makes many reads simple and fast.",
      "It supports secondary indexes, aggregation pipelines, multi-document transactions and schema validation. MongoDB Atlas, its managed service, adds search and vector search features.",
    ],
    whyBusinesses: [
      { title: "Fast iteration", description: "Adding fields does not require a migration, useful in early product stages." },
      { title: "Natural fit for JSON", description: "APIs and JavaScript apps map directly to documents." },
      { title: "Managed scaling", description: "Atlas handles replication, backups and sharding." },
    ],
    capabilities: [
      "Document schema design and indexing strategy",
      "Mongoose models with validation",
      "Aggregation pipelines for reporting",
      "Real-time features with change streams",
      "Performance reviews of slow queries",
    ],
    useCases: [
      { title: "Collaborative app storage", description: "Persisting shared editor state and session history." },
      { title: "Product catalog", description: "Products with varying attributes per category." },
      { title: "Content and activity feeds", description: "Posts, comments and events with flexible metadata." },
    ],
    advantages: [
      { title: "Flexible schema", description: "Documents can vary while the product evolves." },
      { title: "Developer speed", description: "Simple mapping between code objects and stored data." },
      { title: "Horizontal scaling", description: "Sharding supports very large datasets." },
    ],
    considerations: [
      "Highly relational data with many joins, such as finance or CRM, is usually better in PostgreSQL.",
      "Without schema validation and indexes, document stores drift; we add both from the start.",
    ],
    related: ["nodejs", "expressjs", "postgresql"],
    services: ["web-application-development", "mvp-development", "api-development-integration"],
    seo: {
      title: "MongoDB Development Services",
      description: "MongoDB development with disciplined document schemas, indexing, Mongoose validation and aggregation pipelines for flexible, fast-moving applications.",
    },
  },
  {
    slug: "mysql",
    name: "MySQL",
    category: "database",
    summary: "A widely deployed relational database behind WordPress, WooCommerce and countless business applications.",
    website: "https://www.mysql.com",
    hero: {
      headline: "MySQL performance, maintenance and migrations",
      intro: "Many websites and commerce stores already run on MySQL. We tune, maintain and modernize those databases, or migrate them when it makes sense.",
    },
    overview: [
      "MySQL is one of the most widely used relational databases, and the default for WordPress and WooCommerce. With the InnoDB engine it supports transactions, foreign keys and row-level locking.",
      "Many performance problems on established sites trace back to the database: missing indexes, oversized tables or inefficient queries from plugins. These are often fixable without rebuilding the application.",
    ],
    whyBusinesses: [
      { title: "Already in place", description: "Improving the existing database is often cheaper than replacing it." },
      { title: "Wide hosting support", description: "Available on virtually every host and cloud provider." },
      { title: "Familiar tooling", description: "Well-understood backup, replication and admin tools." },
    ],
    capabilities: [
      "Slow query analysis and index optimization",
      "WordPress and WooCommerce database cleanup",
      "Backup and restore procedures",
      "Migrations between hosts or to managed services",
      "Migration from MySQL to PostgreSQL when justified",
    ],
    useCases: [
      { title: "Slow WooCommerce store", description: "Cleaning bloated tables and indexing order queries to speed up checkout and admin." },
      { title: "Hosting migration", description: "Moving a database to managed cloud hosting with minimal downtime." },
      { title: "Legacy PHP application", description: "Stabilizing and documenting an existing database." },
    ],
    advantages: [
      { title: "Read performance", description: "Fast for read-heavy web workloads when well indexed." },
      { title: "Replication", description: "Mature options for read replicas and failover." },
      { title: "Ecosystem", description: "Supported by nearly every language and framework." },
    ],
    considerations: [
      "For new projects needing JSON, vector search or row-level security, we usually recommend PostgreSQL.",
      "Plugin-heavy WordPress sites may need application changes, not only database tuning.",
    ],
    related: ["wordpress", "woocommerce", "postgresql"],
    services: ["website-maintenance-support", "seo-performance-optimization", "cloud-devops"],
    seo: {
      title: "MySQL Optimization & Support",
      description: "MySQL performance tuning, WordPress and WooCommerce database cleanup, backups and migrations to keep established websites and stores fast and stable.",
    },
  },
  {
    slug: "redis",
    name: "Redis",
    category: "database",
    summary: "An in-memory data store for caching, queues, rate limiting and real-time features.",
    website: "https://redis.io",
    hero: {
      headline: "Redis for caching, queues and real-time workloads",
      intro: "We add Redis where it earns its place: caching expensive queries, running background job queues and coordinating real-time features.",
    },
    overview: [
      "Redis keeps data in memory, which makes reads and writes extremely fast. It offers data structures such as strings, hashes, lists, sorted sets and streams, which map directly onto caching, queues, leaderboards and counters.",
      "It is commonly used next to a primary database rather than instead of it, as a message broker for background workers such as Celery or BullMQ, and as a pub/sub layer for real-time updates.",
    ],
    whyBusinesses: [
      { title: "Faster pages", description: "Caching expensive queries and API calls reduces response times." },
      { title: "Reliable background work", description: "Queues move slow tasks such as emails and imports out of the request." },
      { title: "Abuse protection", description: "Fast counters support rate limiting at scale." },
    ],
    capabilities: [
      "Query and API response caching with sensible invalidation",
      "Background job queues (Celery, BullMQ)",
      "Rate limiting and session storage",
      "Pub/sub for real-time notifications",
      "Managed Redis setup and monitoring",
    ],
    useCases: [
      { title: "Background data ingestion", description: "Workers that import spreadsheets on startup without blocking the API." },
      { title: "API caching", description: "Serving frequently requested data without hitting the database." },
      { title: "Live notifications", description: "Broadcasting updates to connected users." },
    ],
    advantages: [
      { title: "Speed", description: "Sub-millisecond operations for hot data." },
      { title: "Versatile structures", description: "Built-in types for queues, sets and streams." },
      { title: "Simple operations", description: "Widely available as a managed service." },
    ],
    considerations: [
      "It adds infrastructure; for small apps, database caching or framework caches may be enough.",
      "In-memory storage needs persistence settings considered if data must survive restarts.",
    ],
    related: ["postgresql", "nodejs", "django", "docker"],
    services: ["cloud-devops", "custom-software-development", "seo-performance-optimization"],
    seo: {
      title: "Redis Caching & Queue Development",
      description: "Redis implementation for caching, background job queues, rate limiting and real-time pub/sub, added where it measurably improves speed and reliability.",
    },
  },
];
