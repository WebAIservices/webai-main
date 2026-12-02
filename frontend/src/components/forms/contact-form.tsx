"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { Field, FormAlert, Honeypot, inputClass, selectClass, textareaClass } from "@/components/forms/field";
import { HumanCheck, humanCheckEnabled } from "@/components/forms/human-check";
import { Button } from "@/components/ui/button";
import { apiUrl, postJson } from "@/lib/api/client";
import { contactSchema, inquiryCategoryOptions, type ContactInput } from "@agency/shared/lib/validation/schemas";

export function ContactForm() {
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  const [token, setToken] = useState<string | undefined>();
  const [serverError, setServerError] = useState<string | null>(null);
  const [done, setDone] = useState<{ reference: string; mode: string } | null>(null);

  const { register, handleSubmit, setError, reset, formState } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: { fullName: "", email: "", company: "", phone: "", message: "", company_website: "" },
  });
  const { errors, isSubmitting } = formState;

  async function onSubmit(values: ContactInput) {
    setServerError(null);
    if (humanCheckEnabled && !token) {
      setServerError("Please complete the verification check.");
      return;
    }
    const result = await postJson<{ reference: string; mode: string }>(apiUrl("/v1/contact"), {
      ...values,
      sourcePage: "/contact",
      turnstileToken: token,
      elapsedMs: Date.now() - startedAt.current,
    });
    if (result.ok) {
      setDone(result.data);
      reset();
      return;
    }
    for (const [name, message] of Object.entries(result.error.fields ?? {})) setError(name as keyof ContactInput, { message });
    setServerError(result.error.message);
  }

  if (done) {
    return (
      <div role="status" className="py-6">
        <CheckCircle2 className="size-8 text-brand" aria-hidden="true" />
        <h3 className="type-h3 mt-5">Message received.</h3>
        <p className="mt-3 text-muted-foreground">
          Thank you — a founder will reply within one business day. Your reference is{" "}
          <span className="font-mono text-foreground">{done.reference}</span>.
        </p>
        {done.mode === "development" && (
          <p className="mt-4 rounded-lg border border-warning/30 bg-warning/5 px-4 py-3 text-[0.85rem] text-warning">
            Development mode: saved to .data/enquiries.json. No email was sent.
          </p>
        )}
        <Button variant="outline" size="md" className="mt-8" onClick={() => setDone(null)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate className="relative grid gap-6 sm:grid-cols-2">
      <Honeypot register={register("company_website")} />
      <Field id="c-name" label="Full name" error={errors.fullName?.message}>
        <input className={inputClass} autoComplete="name" {...register("fullName")} />
      </Field>
      <Field id="c-email" label="Email" error={errors.email?.message}>
        <input className={inputClass} type="email" autoComplete="email" inputMode="email" {...register("email")} />
      </Field>
      <Field id="c-company" label="Company" optional error={errors.company?.message}>
        <input className={inputClass} autoComplete="organization" {...register("company")} />
      </Field>
      <Field id="c-phone" label="Phone" optional hint="With country code, e.g. +1 415 555 0100" error={errors.phone?.message}>
        <input className={inputClass} type="tel" autoComplete="tel" inputMode="tel" {...register("phone")} />
      </Field>
      <Field id="c-category" label="What is it about?" error={errors.category?.message} className="sm:col-span-2">
        <select className={selectClass} defaultValue="" {...register("category")}>
          <option value="" disabled>
            Choose a topic
          </option>
          {inquiryCategoryOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </Field>
      <Field id="c-message" label="Message" error={errors.message?.message} className="sm:col-span-2">
        <textarea className={textareaClass} rows={6} {...register("message")} />
      </Field>
      <div className="sm:col-span-2">
        <label className="flex items-start gap-3 text-[0.9rem] leading-relaxed">
          <input
            type="checkbox"
            className="mt-1 size-4 shrink-0 accent-[var(--brand)]"
            aria-invalid={errors.privacyAccepted ? true : undefined}
            aria-describedby={errors.privacyAccepted ? "c-privacy-error" : undefined}
            {...register("privacyAccepted")}
          />
          <span>
            I agree to my details being used to respond to this message, as described in the{" "}
            <Link href="/legal/privacy-policy" target="_blank" className="link-underline">
              privacy policy
            </Link>
            .
          </span>
        </label>
        {errors.privacyAccepted && (
          <p id="c-privacy-error" role="alert" className="mt-2 text-[0.825rem] text-destructive">
            {errors.privacyAccepted.message}
          </p>
        )}
      </div>
      <div className="sm:col-span-2">
        <HumanCheck onToken={setToken} />
      </div>
      {serverError && (
        <div className="sm:col-span-2">
          <FormAlert>{serverError}</FormAlert>
        </div>
      )}
      <div className="sm:col-span-2">
        <Button type="submit" size="xl" disabled={isSubmitting} className="w-full sm:w-auto">
          {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          {isSubmitting ? "Sending…" : "Send message"}
          {!isSubmitting && <ArrowRight className="size-4" aria-hidden="true" />}
        </Button>
      </div>
    </form>
  );
}
