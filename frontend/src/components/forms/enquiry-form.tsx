"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import type { TurnstileInstance } from "@marsidev/react-turnstile";
import { Field, FormAlert, Honeypot, inputClass, textareaClass } from "@/components/forms/field";
import { HumanCheck, humanCheckEnabled } from "@/components/forms/human-check";
import { Button } from "@/components/ui/button";
import { apiUrl, postJson } from "@/lib/api/client";
import { enquirySchema, type EnquiryInput } from "@agency/shared/lib/validation/schemas";

type EnquiryReceipt = { reference: string; mode: "database" | "development" };
const enquiryFields = ["fullName", "email", "phone", "company", "message"] as const;

export function EnquiryForm() {
  const startedAt = useRef(0);
  const submissionInProgress = useRef(false);
  const successHeading = useRef<HTMLHeadingElement>(null);
  const humanCheck = useRef<TurnstileInstance | undefined>(undefined);
  const [token, setToken] = useState<string>();
  const [serverError, setServerError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<EnquiryReceipt | null>(null);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<EnquiryInput>({
    resolver: zodResolver(enquirySchema),
    mode: "onTouched",
    defaultValues: { fullName: "", email: "", phone: "", company: "", message: "", company_website: "" },
  });

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (receipt) successHeading.current?.focus();
  }, [receipt]);

  async function onSubmit(values: EnquiryInput) {
    if (humanCheckEnabled && !token) {
      setServerError("Please complete the verification check above the submit button.");
      return;
    }

    const search = new URLSearchParams(window.location.search);
    const utm: Record<string, string> = {};
    for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]) {
      const value = search.get(key);
      if (value) utm[key] = value.slice(0, 200);
    }

    const result = await postJson<EnquiryReceipt>(apiUrl("/v1/quote"), {
      ...values,
      utm: Object.keys(utm).length ? utm : undefined,
      turnstileToken: token,
      elapsedMs: Date.now() - startedAt.current,
    });
    if (result.ok) {
      setReceipt(result.data);
      return;
    }

    // Turnstile tokens are single-use, including when a verified submission fails to save.
    setToken(undefined);
    humanCheck.current?.reset();
    const invalidFields = enquiryFields.filter((field) => result.error.fields?.[field]);
    invalidFields.forEach((field, index) => {
      setError(field, { message: result.error.fields?.[field] }, { shouldFocus: index === 0 });
    });
    setServerError(result.error.code === "spam_check_failed"
      ? "We could not verify this submission. Please try again."
      : result.error.message);
  }

  if (receipt) {
    return (
      <div role="status" className="py-6">
        <CheckCircle2 className="size-8 text-brand" aria-hidden="true" />
        <h2 ref={successHeading} tabIndex={-1} className="type-h3 mt-5">Thank you for reaching out!</h2>
        <p className="mt-3 text-muted-foreground">
          We&apos;ve received your enquiry and will get back to you within one business day.
        </p>
        <p className="mt-4 text-[0.9rem] text-muted-foreground">
          Reference <span className="font-mono text-foreground">{receipt.reference}</span>
        </p>
        {receipt.mode === "development" && (
          <p className="mt-4 text-[0.85rem] text-muted-foreground">Development mode. This enquiry was saved to the local development store.</p>
        )}
      </div>
    );
  }

  return (
    <form
      aria-label="Project enquiry"
      className="relative grid gap-6 sm:grid-cols-2"
      method="post"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (submissionInProgress.current) return;
        submissionInProgress.current = true;
        setServerError(null);
        void handleSubmit(onSubmit)(event).finally(() => {
          submissionInProgress.current = false;
        });
      }}
    >
      <Honeypot register={register("company_website")} />
      <Field id="enquiry-name" label="Full Name" error={errors.fullName?.message} className="min-w-0 sm:col-span-2">
        <input className={inputClass} autoComplete="name" placeholder="Your full name" required {...register("fullName")} />
      </Field>
      <Field id="enquiry-email" label="Email Address" error={errors.email?.message} className="min-w-0">
        <input className={inputClass} type="email" autoComplete="email" placeholder="you@company.com" required {...register("email")} />
      </Field>
      <Field id="enquiry-phone" label="Phone Number" optional error={errors.phone?.message} className="min-w-0">
        <input className={inputClass} type="tel" autoComplete="tel" placeholder="+91 98765 43210" {...register("phone")} />
      </Field>
      <Field id="enquiry-company" label="Company / Business Name" optional error={errors.company?.message} className="min-w-0 sm:col-span-2">
        <input className={inputClass} autoComplete="organization" placeholder="Your company name" {...register("company")} />
      </Field>
      <Field id="enquiry-message" label="What would you like to discuss?" error={errors.message?.message} className="min-w-0 sm:col-span-2">
        <textarea
          className={textareaClass}
          rows={5}
          placeholder="Tell us about your project, business requirements, website, mobile app, AI automation, or anything else you would like to discuss."
          required
          {...register("message")}
        />
      </Field>
      {humanCheckEnabled && (
        <div className="min-w-0 sm:col-span-2">
          <HumanCheck onToken={setToken} widgetRef={humanCheck} />
        </div>
      )}
      {serverError && <div className="sm:col-span-2"><FormAlert>{serverError}</FormAlert></div>}
      <div className="sm:col-span-2">
        <Button type="submit" size="xl" disabled={isSubmitting} className="w-full">
          {isSubmitting ? (
            <><Loader2 className="size-4 animate-spin" aria-hidden="true" /> Sending Message...</>
          ) : (
            <>Send Message <ArrowRight className="size-4" aria-hidden="true" /></>
          )}
        </Button>
        <p className="mt-3 text-center text-[0.85rem] text-muted-foreground">
          No spam. No obligation. Just a conversation about your project.
        </p>
        <p className="mt-2 text-center text-[0.8rem] text-muted-foreground">
          See our <Link href="/legal/privacy-policy" className="link-underline">privacy policy</Link> for how we use your details.
        </p>
      </div>
    </form>
  );
}
