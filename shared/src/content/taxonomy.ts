/**
 * Canonical taxonomy. Every slug used anywhere in the site (navigation,
 * content cross-links, CMS references, sitemap) must come from these lists.
 */

export const serviceGroups = [
  {
    id: "development",
    title: "Development",
    description: "Websites, applications and products, engineered end to end.",
  },
  {
    id: "ai",
    title: "AI & Intelligent Solutions",
    description: "Practical AI that plugs into real workflows and data.",
  },
  {
    id: "digital",
    title: "Digital & Technology Services",
    description: "Design, cloud, quality and long-term support.",
  },
] as const;

export type ServiceGroupId = (typeof serviceGroups)[number]["id"];

export const serviceIndex = [
  // Development
  { slug: "web-development", title: "Website Development", group: "development", icon: "globe" },
  { slug: "web-application-development", title: "Web Application Development", group: "development", icon: "app-window" },
  { slug: "mobile-app-development", title: "Mobile App Development", group: "development", icon: "smartphone" },
  { slug: "custom-software-development", title: "Custom Software Development", group: "development", icon: "blocks" },
  { slug: "ecommerce-development", title: "E-commerce Development", group: "development", icon: "shopping-bag" },
  { slug: "saas-development", title: "SaaS Development", group: "development", icon: "layers" },
  { slug: "mvp-development", title: "MVP Development", group: "development", icon: "rocket" },
  // AI
  { slug: "ai-development", title: "AI Development", group: "ai", icon: "sparkles" },
  { slug: "ai-agents", title: "AI Agents", group: "ai", icon: "bot" },
  { slug: "generative-ai-solutions", title: "Generative AI Solutions", group: "ai", icon: "wand" },
  { slug: "ai-chatbot-development", title: "AI Chatbot Development", group: "ai", icon: "message-square" },
  { slug: "rag-applications", title: "RAG Applications", group: "ai", icon: "library" },
  { slug: "business-process-automation", title: "Business Process Automation", group: "ai", icon: "workflow" },
  // Digital & technology
  { slug: "ui-ux-design", title: "UI/UX Design", group: "digital", icon: "pen-tool" },
  { slug: "cloud-devops", title: "Cloud & DevOps", group: "digital", icon: "cloud" },
  { slug: "api-development-integration", title: "API Development & Integration", group: "digital", icon: "plug" },
  { slug: "seo-performance-optimization", title: "SEO & Performance Optimization", group: "digital", icon: "gauge" },
  { slug: "software-testing-qa", title: "Software Testing & QA", group: "digital", icon: "shield-check" },
  { slug: "website-maintenance-support", title: "Website Maintenance & Support", group: "digital", icon: "wrench" },
  { slug: "dedicated-development-teams", title: "Dedicated Development Teams", group: "digital", icon: "users" },
] as const satisfies readonly { slug: string; title: string; group: ServiceGroupId; icon: string }[];

export type ServiceSlug = (typeof serviceIndex)[number]["slug"];

export const technologyCategories = [
  { id: "frontend", title: "Frontend" },
  { id: "backend", title: "Backend" },
  { id: "mobile", title: "Mobile" },
  { id: "database", title: "Database" },
  { id: "cloud", title: "Cloud & DevOps" },
  { id: "platforms", title: "Platforms" },
  { id: "ai", title: "AI Technologies" },
] as const;

export type TechnologyCategoryId = (typeof technologyCategories)[number]["id"];

export const technologyIndex = [
  { slug: "react", name: "React", category: "frontend" },
  { slug: "nextjs", name: "Next.js", category: "frontend" },
  { slug: "typescript", name: "TypeScript", category: "frontend" },
  { slug: "javascript", name: "JavaScript", category: "frontend" },
  { slug: "tailwind-css", name: "Tailwind CSS", category: "frontend" },
  { slug: "html-css", name: "HTML & CSS", category: "frontend" },
  { slug: "nodejs", name: "Node.js", category: "backend" },
  { slug: "expressjs", name: "Express.js", category: "backend" },
  { slug: "nestjs", name: "NestJS", category: "backend" },
  { slug: "python", name: "Python", category: "backend" },
  { slug: "django", name: "Django", category: "backend" },
  { slug: "fastapi", name: "FastAPI", category: "backend" },
  { slug: "react-native", name: "React Native", category: "mobile" },
  { slug: "expo", name: "Expo", category: "mobile" },
  { slug: "flutter", name: "Flutter", category: "mobile" },
  { slug: "postgresql", name: "PostgreSQL", category: "database" },
  { slug: "mongodb", name: "MongoDB", category: "database" },
  { slug: "mysql", name: "MySQL", category: "database" },
  { slug: "redis", name: "Redis", category: "database" },
  { slug: "aws", name: "AWS", category: "cloud" },
  { slug: "docker", name: "Docker", category: "cloud" },
  { slug: "nginx", name: "Nginx", category: "cloud" },
  { slug: "vercel", name: "Vercel", category: "cloud" },
  { slug: "github-actions", name: "GitHub Actions", category: "cloud" },
  { slug: "wordpress", name: "WordPress", category: "platforms" },
  { slug: "shopify", name: "Shopify", category: "platforms" },
  { slug: "woocommerce", name: "WooCommerce", category: "platforms" },
  { slug: "supabase", name: "Supabase", category: "platforms" },
  { slug: "large-language-models", name: "Large Language Models", category: "ai" },
  { slug: "langchain", name: "LangChain", category: "ai" },
  { slug: "langgraph", name: "LangGraph", category: "ai" },
  { slug: "vector-databases", name: "Vector Databases", category: "ai" },
  { slug: "openai-api", name: "OpenAI API", category: "ai" },
  { slug: "rag", name: "RAG", category: "ai" },
] as const satisfies readonly { slug: string; name: string; category: TechnologyCategoryId }[];

export type TechnologySlug = (typeof technologyIndex)[number]["slug"];

export const industryIndex = [
  { slug: "real-estate", name: "Real Estate", icon: "building" },
  { slug: "construction", name: "Construction", icon: "hard-hat" },
  { slug: "healthcare", name: "Healthcare", icon: "heart-pulse" },
  { slug: "education", name: "Education", icon: "graduation-cap" },
  { slug: "finance-fintech", name: "Finance & FinTech", icon: "landmark" },
  { slug: "restaurants-food", name: "Restaurants & Food", icon: "utensils" },
  { slug: "ecommerce-retail", name: "E-commerce & Retail", icon: "shopping-bag" },
  { slug: "travel-hospitality", name: "Travel & Hospitality", icon: "plane" },
  { slug: "logistics-transportation", name: "Logistics & Transportation", icon: "truck" },
  { slug: "manufacturing", name: "Manufacturing", icon: "factory" },
  { slug: "startups-saas", name: "Startups & SaaS", icon: "rocket" },
  { slug: "professional-services", name: "Professional Services", icon: "briefcase" },
  { slug: "automotive", name: "Automotive", icon: "car" },
  { slug: "fitness-wellness", name: "Fitness & Wellness", icon: "dumbbell" },
] as const satisfies readonly { slug: string; name: string; icon: string }[];

export type IndustrySlug = (typeof industryIndex)[number]["slug"];

export const projectCategories = [
  { slug: "web-applications", title: "Web Applications" },
  { slug: "mobile-applications", title: "Mobile Applications" },
  { slug: "business-websites", title: "Business Websites" },
  { slug: "ecommerce", title: "E-commerce" },
  { slug: "ai-solutions", title: "AI Solutions" },
  { slug: "saas-platforms", title: "SaaS Platforms" },
  { slug: "custom-software", title: "Custom Software" },
] as const;

export type ProjectCategorySlug = (typeof projectCategories)[number]["slug"];

export const blogCategories = [
  { slug: "engineering", title: "Engineering", description: "How we build: architecture, code quality and delivery." },
  { slug: "ai", title: "AI in Practice", description: "Applied AI for real business workflows." },
  { slug: "product", title: "Product & Strategy", description: "Planning, scoping and budgeting software projects." },
] as const;

export type BlogCategorySlug = (typeof blogCategories)[number]["slug"];

export function serviceTitle(slug: string): string | undefined {
  return serviceIndex.find((s) => s.slug === slug)?.title;
}

export function technologyName(slug: string): string | undefined {
  return technologyIndex.find((t) => t.slug === slug)?.name;
}

export function industryName(slug: string): string | undefined {
  return industryIndex.find((i) => i.slug === slug)?.name;
}

export function projectCategoryTitle(slug: string): string | undefined {
  return projectCategories.find((c) => c.slug === slug)?.title;
}
