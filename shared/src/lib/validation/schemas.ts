import { z } from "zod";
import { serviceIndex } from "@agency/shared/content/taxonomy";

/** Shared by the browser forms and the API routes, so both validate identically. */

const trimmed = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`);
const requiredText = (label: string, max: number) => trimmed(max).min(1, `${label} is required.`);

export const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address."));

const phoneSchema = z
  .string()
  .trim()
  .max(32)
  // A dial code on its own (auto-filled from the country) means "no phone".
  .transform((v) => (/^\+?\d{1,4}$/.test(v) ? "" : v))
  .pipe(z.string().regex(/^\+?[0-9\s().-]{6,32}$/, "Enter a valid phone number, including the country code.").or(z.literal("")));

const urlSchema = z
  .string()
  .trim()
  .max(300)
  .transform((v) => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v))
  .pipe(z.url("Enter a valid URL.").or(z.literal("")));

export const budgetOptions = [
  { value: "under-1k", label: "Under $1,000" },
  { value: "1k-5k", label: "$1,000–$5,000" },
  { value: "5k-10k", label: "$5,000–$10,000" },
  { value: "10k-25k", label: "$10,000–$25,000" },
  { value: "25k-plus", label: "$25,000+" },
  { value: "not-sure", label: "Not sure yet" },
] as const;

export const timelineOptions = [
  { value: "asap", label: "As soon as possible" },
  { value: "1-3-months", label: "Within 1–3 months" },
  { value: "3-6-months", label: "Within 3–6 months" },
  { value: "6-plus-months", label: "6+ months" },
  { value: "flexible", label: "Flexible" },
] as const;

export const contactMethodOptions = [
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone call" },
  { value: "video", label: "Video call" },
  { value: "whatsapp", label: "WhatsApp" },
] as const;

export const inquiryCategoryOptions = [
  { value: "new-project", label: "A new project" },
  { value: "existing-product", label: "Help with an existing product" },
  { value: "partnership", label: "Partnership" },
  { value: "careers", label: "Careers" },
  { value: "other", label: "Something else" },
] as const;

const serviceSlugs = serviceIndex.map((s) => s.slug) as [string, ...string[]];
const values = <T extends readonly { value: string }[]>(opts: T) => opts.map((o) => o.value) as [T[number]["value"], ...T[number]["value"][]];

/** Anti-spam fields every public form submits. */
const antiSpam = {
  turnstileToken: z.string().max(4096).optional(),
  /** Honeypot: must stay empty. */
  company_website: z.string().max(0, "Spam detected.").optional().or(z.literal("")),
  /** Milliseconds the form was open; very fast submissions are bots. */
  elapsedMs: z.number().int().nonnegative().optional(),
};

export const contactSchema = z.object({
  fullName: requiredText("Your name", 120),
  email: emailSchema,
  company: trimmed(160).optional().default(""),
  phone: phoneSchema.optional().default(""),
  category: z.enum(values(inquiryCategoryOptions), { message: "Choose a topic." }),
  message: requiredText("A message", 5000).min(10, "Tell us a little more (at least 10 characters)."),
  privacyAccepted: z.literal(true, { message: "Please accept the privacy policy." }),
  sourcePage: trimmed(300).optional(),
  ...antiSpam,
});

const quoteContext = {
  sourcePage: trimmed(300).optional(),
  utm: z.record(z.string().max(40), z.string().max(200)).optional(),
  ...antiSpam,
};

const enquiryPhoneError = "Enter a valid phone number, including the country code.";
const enquiryPhoneSchema = z.string().trim().max(32, enquiryPhoneError).refine(
  (value) => !value || (/^\+?[0-9 ().\u00a0\u202f-]+$/.test(value) && value.replace(/\D/g, "").length >= 6),
  enquiryPhoneError,
);

export const enquirySchema = z.object({
  fullName: requiredText("Your name", 120),
  email: emailSchema,
  phone: enquiryPhoneSchema.optional(),
  company: trimmed(160).optional(),
  message: requiredText("A message", 5000),
  ...quoteContext,
});
export type EnquiryInput = z.input<typeof enquirySchema>;

/** Supports clients that still submit the original quote payload. */
export const legacyQuoteSchema = z.object({
  fullName: requiredText("Your name", 120),
  email: emailSchema,
  company: trimmed(160).optional().default(""),
  phone: phoneSchema.optional().default(""),
  country: requiredText("Country", 80),
  websiteUrl: urlSchema.optional().default(""),
  services: z.array(z.enum(serviceSlugs)).min(1, "Choose at least one service.").max(20),
  budget: z.enum(values(budgetOptions), { message: "Choose a budget range." }),
  timeline: z.enum(values(timelineOptions), { message: "Choose a timeline." }),
  description: requiredText("A project description", 8000).min(30, "Please describe the project in a few sentences (30+ characters)."),
  preferredContact: z.enum(values(contactMethodOptions), { message: "Choose how we should contact you." }),
  privacyAccepted: z.literal(true, { message: "Please accept the privacy policy." }),
  ...quoteContext,
});

export const newsletterSchema = z.object({
  email: emailSchema,
  source: trimmed(60).optional().default("website"),
  company: z.string().max(0).optional().or(z.literal("")),
});

export const careerApplicationSchema = z.object({
  jobSlug: requiredText("Role", 120),
  fullName: requiredText("Your name", 120),
  email: emailSchema,
  phone: phoneSchema.optional().default(""),
  linkedinUrl: urlSchema.optional().default(""),
  portfolioUrl: urlSchema.optional().default(""),
  resumeUrl: urlSchema.refine((v) => v.length > 0, "Add a link to your CV (Google Drive, Dropbox, etc.)."),
  coverLetter: trimmed(6000).optional().default(""),
  privacyAccepted: z.literal(true, { message: "Please accept the privacy policy." }),
  ...antiSpam,
});

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export function labelFor<T extends readonly { value: string; label: string }[]>(options: T, value: string | undefined) {
  return options.find((o) => o.value === value)?.label ?? value ?? "";
}
