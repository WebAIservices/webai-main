import { defineQuery } from "next-sanity";

const seo = `"seo": seo{title, description}`;

const serviceFields = `
  "slug": slug.current, title, group, summary, capabilities, hero{headline, intro},
  introduction, benefits[]{title, description}, features[]{title, description},
  process[]{title, description}, deliverables, faqs[]{question, answer},
  "technologies": technologies[]->slug.current,
  "industries": industries[]->slug.current,
  "related": related[]->slug.current,
  ${seo}`;

export const servicesQuery = defineQuery(`*[_type == "service" && defined(slug.current)] | order(order asc, title asc){${serviceFields}}`);
export const serviceBySlugQuery = defineQuery(`*[_type == "service" && slug.current == $slug][0]{${serviceFields}}`);

const technologyFields = `
  "slug": slug.current, name, category, summary, website, hero{headline, intro}, overview,
  whyBusinesses[]{title, description}, capabilities, useCases[]{title, description},
  advantages[]{title, description}, considerations,
  "related": related[]->slug.current, "services": services[]->slug.current, ${seo}`;

export const technologiesQuery = defineQuery(`*[_type == "technology" && defined(slug.current)] | order(order asc, name asc){${technologyFields}}`);

const industryFields = `
  "slug": slug.current, name, summary, hero{headline, intro}, introduction,
  challenges[]{title, description}, solutions[]{title, description}, features,
  useCases[]{title, description},
  "technologies": technologies[]->slug.current, "services": services[]->slug.current, ${seo}`;

export const industriesQuery = defineQuery(`*[_type == "industry" && defined(slug.current)] | order(order asc, name asc){${industryFields}}`);

const projectFields = `
  "slug": slug.current, title, tagline, kind, status, categories,
  "industries": industries[]->slug.current, "services": services[]->slug.current,
  "technologies": technologies[]->slug.current,
  summary, overview, problem, solution, features, stack[]{label, items},
  architecture{description, flow[]{from, to, label}},
  challenges[]{title, description}, outcomes, links{github, live},
  "images": images[]{"src": asset->url, alt, caption,
    "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height},
  year, "featured": coalesce(featured, false), "caseStudy": coalesce(caseStudy, false),
  "accent": coalesce(accent, "blue"), ${seo}`;

export const projectsQuery = defineQuery(`*[_type == "project" && defined(slug.current)] | order(order asc, title asc){${projectFields}}`);
export const projectBySlugQuery = defineQuery(`*[_type == "project" && slug.current == $slug][0]{${projectFields}}`);

const postListFields = `
  "slug": slug.current, title, excerpt, "category": category->slug.current, tags,
  "author": author->slug.current, publishedAt, updatedAt, "coverAlt": coverImage.alt,
  "coverImage": coverImage.asset->url, ${seo}`;

export const postsQuery = defineQuery(`*[_type == "blogPost" && defined(slug.current) && defined(publishedAt) && publishedAt <= now()] | order(publishedAt desc){${postListFields}}`);
export const postBySlugQuery = defineQuery(`*[_type == "blogPost" && slug.current == $slug && defined(publishedAt)][0]{${postListFields}, "portableBody": body}`);

export const authorsQuery = defineQuery(`*[_type == "author" && defined(slug.current)]{"slug": slug.current, name, role, bio}`);

export const engagementModelsQuery = defineQuery(`*[_type == "engagementModel" && defined(slug.current)] | order(order asc){
  "slug": slug.current, title, summary, description, bestFor, notIdealFor, howBillingWorks, typicalProjects}`);

export const faqsQuery = defineQuery(`*[_type == "faq" && (!defined($scope) || scope == $scope)] | order(order asc){scope, question, answer}`);

export const testimonialsQuery = defineQuery(`*[_type == "testimonial" && approved == true]{
  quote, name, role, company, "projectSlug": project->slug.current, approved}`);

export const teamQuery = defineQuery(`*[_type == "teamMember" && defined(slug.current)] | order(order asc){
  "slug": slug.current, name, role, focus, bio, responsibilities, "image": image.asset->url, linkedin, github}`);

export const jobOpeningsQuery = defineQuery(`*[_type == "jobOpening" && defined(slug.current) && defined(postedAt) && (!defined(validThrough) || validThrough > now())] | order(postedAt desc){
  "slug": slug.current, title, department, location, employmentType, "remote": coalesce(remote, false),
  summary, responsibilities, requirements, niceToHave, postedAt, validThrough, salary}`);

export const siteSettingsQuery = defineQuery(`*[_type == "siteSettings"][0]{
  tagline, description, contactEmail, contactPhone, schedulingUrl, socialLinks[]{platform, url}, announcement}`);
