import { Router } from "express";
import { features } from "@agency/shared/config/features";
import { siteConfig } from "@agency/shared/config/site";
import { serviceTitle } from "@agency/shared/content/taxonomy";
import {
  budgetOptions,
  careerApplicationSchema,
  contactMethodOptions,
  contactSchema,
  enquirySchema,
  inquiryCategoryOptions,
  labelFor,
  legacyQuoteSchema,
  newsletterSchema,
  timelineOptions,
} from "@agency/shared/lib/validation/schemas";
import { StorageUnavailableError, submitEnquiry, type EnquiryPayload } from "@/features/enquiries/service";
import { route } from "@/lib/api/handler";
import { guardPublicForm } from "@/lib/api/public-form";
import { errors, ok } from "@/lib/api/response";
import { isJobOpen } from "@/lib/content/jobs";
import { appendDevRecord, readDevRecords } from "@/lib/dev-store";
import type { EnquiryEmailData } from "@/lib/email/templates";
import { getAdminClient } from "@/lib/supabase/admin";

/**
 * Public, unauthenticated form endpoints. Each request passes through
 * rate limiting, validation, honeypot/timing and Turnstile before anything
 * is stored, and the record is saved before any email is attempted.
 */
export const publicRouter = Router();

function unavailableMessage() {
  const email = siteConfig.contact.email;
  return email
    ? `We could not send your enquiry just now. Please try again shortly, or email us at ${email}.`
    : "We could not send your enquiry just now. Please try again in a few minutes.";
}

async function savePublicEnquiry(
  guard: { ipHash: string; userAgent: string },
  email: EnquiryEmailData,
  details: Pick<EnquiryPayload, "inquiry_category" | "country" | "website_url" | "services" | "budget" | "timeline" | "preferred_contact" | "privacy_accepted" | "source_page" | "utm">,
) {
  try {
    const saved = await submitEnquiry({
      ...details,
      type: email.kind,
      full_name: email.fullName,
      email: email.email,
      phone: email.phone,
      company: email.company,
      message: email.message,
      ip_hash: guard.ipHash,
      user_agent: guard.userAgent,
    }, email);
    return ok({ reference: saved.enquiryId.slice(0, 8).toUpperCase(), mode: saved.mode }, { status: 201 });
  } catch (error) {
    if (error instanceof StorageUnavailableError) return errors.unavailable(unavailableMessage());
    console.error(`[api/${email.kind}]`, error);
    return errors.internal();
  }
}

publicRouter.post(
  "/contact",
  route(async (req) => {
    const guard = await guardPublicForm(req, contactSchema, { name: "contact", windowSeconds: 3600, max: 6 });
    if (!guard.ok) return guard.reply;
    const d = guard.data;
    return savePublicEnquiry(guard, {
      kind: "contact",
      fullName: d.fullName,
      email: d.email,
      company: d.company,
      phone: d.phone,
      category: labelFor(inquiryCategoryOptions, d.category),
      message: d.message,
    }, {
      inquiry_category: d.category,
      privacy_accepted: d.privacyAccepted,
      source_page: d.sourcePage,
    });
  }),
);

publicRouter.post(
  "/quote",
  route(async (req) => {
    const schema = req.body?.description === undefined ? enquirySchema : legacyQuoteSchema;
    const guard = await guardPublicForm(req, schema, { name: "quote", windowSeconds: 3600, max: 5 });
    if (!guard.ok) return guard.reply;
    const d = guard.data;
    const legacy = "description" in d ? d : undefined;
    return savePublicEnquiry(guard, {
      kind: "quote",
      fullName: d.fullName,
      email: d.email,
      company: d.company,
      phone: d.phone,
      country: legacy?.country,
      websiteUrl: legacy?.websiteUrl,
      services: legacy?.services.map((s) => serviceTitle(s) ?? s),
      budget: labelFor(budgetOptions, legacy?.budget),
      timeline: labelFor(timelineOptions, legacy?.timeline),
      preferredContact: labelFor(contactMethodOptions, legacy?.preferredContact),
      message: "description" in d ? d.description : d.message,
    }, {
      country: legacy?.country,
      website_url: legacy?.websiteUrl,
      services: legacy?.services,
      budget: legacy?.budget,
      timeline: legacy?.timeline,
      preferred_contact: legacy?.preferredContact,
      privacy_accepted: legacy?.privacyAccepted,
      source_page: legacy ? legacy.sourcePage : d.sourcePage ?? "/get-quote",
      utm: d.utm,
    });
  }),
);

publicRouter.post(
  "/newsletter",
  route(async (req) => {
    // Single-field form in the footer: honeypot + rate limit, no Turnstile widget.
    const guard = await guardPublicForm(req, newsletterSchema, { name: "newsletter", windowSeconds: 3600, max: 5, requireHuman: false });
    if (!guard.ok) return guard.reply;
    const { email, source } = guard.data;
    try {
      if (features.supabaseAdmin) {
        const { error } = await getAdminClient()
          .from("newsletter_subscribers")
          .upsert(
            { email, source, status: "subscribed", consent_at: new Date().toISOString(), unsubscribed_at: null },
            { onConflict: "email", ignoreDuplicates: false },
          );
        if (error) {
          console.error("[api/newsletter]", error.message);
          return errors.internal();
        }
        return ok({ status: "subscribed" }, { status: 201 });
      }
      if (features.devFallbacks) {
        const existing = await readDevRecords<{ email: string }>("newsletter_subscribers");
        if (!existing.some((s) => s.email === email)) await appendDevRecord("newsletter_subscribers", { email, source, status: "subscribed" });
        return ok({ status: "subscribed", mode: "development" }, { status: 201 });
      }
      return errors.unavailable("Newsletter sign-up is temporarily unavailable.");
    } catch (error) {
      console.error("[api/newsletter]", error);
      return errors.internal();
    }
  }),
);

/**
 * Applications carry a link to the CV rather than a file upload: no
 * untrusted files are stored, and there is no upload attack surface.
 */
publicRouter.post(
  "/careers/apply",
  route(async (req) => {
    const guard = await guardPublicForm(req, careerApplicationSchema, { name: "careers", windowSeconds: 3600, max: 4 });
    if (!guard.ok) return guard.reply;
    const d = guard.data;
    if (!(await isJobOpen(d.jobSlug))) return errors.validation({ jobSlug: "This role is no longer open." });

    const record = {
      job_slug: d.jobSlug,
      full_name: d.fullName,
      email: d.email,
      phone: d.phone || null,
      linkedin_url: d.linkedinUrl || null,
      portfolio_url: d.portfolioUrl || null,
      resume_url: d.resumeUrl,
      cover_letter: d.coverLetter || null,
    };
    try {
      if (features.supabaseAdmin) {
        const { error } = await getAdminClient().from("job_applications").insert(record);
        if (error) {
          console.error("[api/careers/apply]", error.message);
          return errors.internal();
        }
        return ok({ status: "received" }, { status: 201 });
      }
      if (features.devFallbacks) {
        await appendDevRecord("job_applications", record);
        return ok({ status: "received", mode: "development" }, { status: 201 });
      }
      return errors.unavailable();
    } catch (error) {
      console.error("[api/careers/apply]", error);
      return errors.internal();
    }
  }),
);
