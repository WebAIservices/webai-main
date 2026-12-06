"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { z } from "zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Field, FormAlert, Honeypot, inputClass, textareaClass } from "@/components/forms/field";
import { HumanCheck, humanCheckEnabled } from "@/components/forms/human-check";
import { Button } from "@/components/ui/button";
import { apiUrl, postJson } from "@/lib/api/client";
import { careerApplicationSchema } from "@agency/shared/lib/validation/schemas";

type Input = z.input<typeof careerApplicationSchema>;

export function ApplicationForm({ jobSlug }: { jobSlug: string }) {
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  const [token, setToken] = useState<string | undefined>();
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const { register, handleSubmit, setError, formState } = useForm<Input>({
    resolver: zodResolver(careerApplicationSchema),
    mode: "onTouched",
    defaultValues: { jobSlug, fullName: "", email: "", phone: "", linkedinUrl: "", portfolioUrl: "", resumeUrl: "", coverLetter: "", company_website: "" },
  });
  const { errors, isSubmitting } = formState;

  async function onSubmit(values: Input) {
    setServerError(null);
    if (humanCheckEnabled && !token) return setServerError("Please complete the verification check.");
    const result = await postJson(apiUrl("/v1/careers/apply"), { ...values, turnstileToken: token, elapsedMs: Date.now() - startedAt.current });
    if (result.ok) return setDone(true);
    for (const [name, message] of Object.entries(result.error.fields ?? {})) setError(name as keyof Input, { message });
    setServerError(result.error.message);
  }

  if (done) {
    return (
      <div role="status">
        <CheckCircle2 className="size-8 text-brand" aria-hidden="true" />
        <p className="type-h4 mt-4">Application received</p>
        <p className="mt-2 text-muted-foreground">Thank you. We review every application and reply either way.</p>
      </div>
    );
  }

  return (
    <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate className="relative grid gap-5">
      <Honeypot register={register("company_website")} />
      <input type="hidden" {...register("jobSlug")} />
      <Field id="a-name" label="Full name" error={errors.fullName?.message}>
        <input className={inputClass} autoComplete="name" {...register("fullName")} />
      </Field>
      <Field id="a-email" label="Email" error={errors.email?.message}>
        <input className={inputClass} type="email" autoComplete="email" {...register("email")} />
      </Field>
      <Field id="a-phone" label="Phone" optional error={errors.phone?.message}>
        <input className={inputClass} type="tel" autoComplete="tel" {...register("phone")} />
      </Field>
      <Field id="a-resume" label="Link to your CV" hint="A shareable Google Drive, Dropbox or OneDrive link." error={errors.resumeUrl?.message}>
        <input className={inputClass} type="url" {...register("resumeUrl")} />
      </Field>
      <Field id="a-linkedin" label="LinkedIn" optional error={errors.linkedinUrl?.message}>
        <input className={inputClass} type="url" {...register("linkedinUrl")} />
      </Field>
      <Field id="a-portfolio" label="Portfolio or GitHub" optional error={errors.portfolioUrl?.message}>
        <input className={inputClass} type="url" {...register("portfolioUrl")} />
      </Field>
      <Field id="a-cover" label="Why this role?" optional error={errors.coverLetter?.message}>
        <textarea className={textareaClass} rows={5} {...register("coverLetter")} />
      </Field>
      <label className="flex items-start gap-3 text-[0.9rem]">
        <input type="checkbox" className="mt-1 size-4 accent-[var(--brand)]" {...register("privacyAccepted")} />
        <span>
          I agree to my data being processed for this application as described in the{" "}
          <Link href="/legal/privacy-policy" className="link-underline" target="_blank">
            privacy policy
          </Link>
          .
        </span>
      </label>
      {errors.privacyAccepted && <p role="alert" className="text-[0.825rem] text-destructive">{errors.privacyAccepted.message}</p>}
      <HumanCheck onToken={setToken} action="careers" />
      {serverError && <FormAlert>{serverError}</FormAlert>}
      <Button type="submit" size="xl" disabled={isSubmitting}>
        {isSubmitting && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
        Submit application
      </Button>
    </form>
  );
}
