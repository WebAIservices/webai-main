"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { Field, FormAlert, Honeypot, inputClass, selectClass, textareaClass } from "@/components/forms/field";
import { HumanCheck, humanCheckEnabled } from "@/components/forms/human-check";
import { Button } from "@/components/ui/button";
import { serviceGroups, serviceIndex } from "@agency/shared/content/taxonomy";
import { apiUrl, postJson } from "@/lib/api/client";
import { countries } from "@agency/shared/lib/validation/countries";
import { budgetOptions, contactMethodOptions, quoteSchema, timelineOptions, type QuoteInput } from "@agency/shared/lib/validation/schemas";
import { cn } from "@/lib/utils";

const steps: { title: string; fields: FieldPath<QuoteInput>[] }[] = [
  { title: "About you", fields: ["fullName", "email", "company", "country", "phone", "websiteUrl"] },
  { title: "Your project", fields: ["services", "budget", "timeline"] },
  { title: "Details", fields: ["description", "preferredContact", "privacyAccepted"] },
];

export function QuoteForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState(0);
  const [serverError, setServerError] = useState<string | null>(null);
  const [token, setToken] = useState<string | undefined>();

  const preselected = useMemo(() => {
    const s = searchParams.get("service");
    return s && serviceIndex.some((x) => x.slug === s) ? [s] : [];
  }, [searchParams]);

  const form = useForm<QuoteInput>({
    resolver: zodResolver(quoteSchema),
    mode: "onTouched",
    defaultValues: {
      fullName: "",
      email: "",
      company: "",
      phone: "",
      country: "",
      websiteUrl: "",
      services: preselected as QuoteInput["services"],
      description: "",
      company_website: "",
    },
  });
  const { register, handleSubmit, trigger, watch, setValue, setError, formState } = form;
  const { errors, isSubmitting } = formState;

  // Keep the phone prefix in step with the chosen country.
  const country = watch("country");
  const previousDial = useRef("");
  useEffect(() => {
    const dial = countries.find((c) => c.name === country)?.dial ?? "";
    const phone = form.getValues("phone") ?? "";
    if (dial && (phone.trim() === "" || phone.trim() === previousDial.current)) setValue("phone", `${dial} `);
    previousDial.current = dial;
  }, [country, form, setValue]);

  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  async function next() {
    const valid = await trigger(steps[step]!.fields, { shouldFocus: true });
    if (valid) setStep((s) => Math.min(s + 1, steps.length - 1));
  }

  async function onSubmit(values: QuoteInput) {
    setServerError(null);
    if (humanCheckEnabled && !token) {
      setServerError("Please complete the verification check above the submit button.");
      return;
    }
    const utm: Record<string, string> = {};
    for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]) {
      const v = searchParams.get(key);
      if (v) utm[key] = v.slice(0, 200);
    }
    const phone = (values.phone ?? "").trim();
    const result = await postJson<{ reference: string; mode: string }>(apiUrl("/v1/quote"), {
      ...values,
      phone: /^\+\d{1,4}$/.test(phone) ? "" : phone,
      sourcePage: "/get-quote",
      utm: Object.keys(utm).length ? utm : undefined,
      turnstileToken: token,
      elapsedMs: Date.now() - startedAt.current,
    });
    if (result.ok) {
      try {
        sessionStorage.setItem("quote:reference", result.data.reference);
      } catch {
        /* ignore */
      }
      router.push(`/get-quote/thank-you?ref=${encodeURIComponent(result.data.reference)}${result.data.mode === "development" ? "&mode=development" : ""}`);
      return;
    }
    if (result.error.fields) {
      let firstStep = steps.length;
      for (const [name, message] of Object.entries(result.error.fields)) {
        setError(name as FieldPath<QuoteInput>, { message });
        const idx = steps.findIndex((s) => s.fields.includes(name as FieldPath<QuoteInput>));
        if (idx >= 0) firstStep = Math.min(firstStep, idx);
      }
      if (firstStep < steps.length) setStep(firstStep);
    }
    setServerError(result.error.message);
  }

  const selectedServices = watch("services") ?? [];

  return (
    <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} noValidate className="relative">
      <Honeypot register={register("company_website")} />

      {/* Progress */}
      <ol className="mb-10 grid grid-cols-3 gap-3" aria-label="Form progress">
        {steps.map((s, i) => (
          <li key={s.title} aria-current={i === step ? "step" : undefined}>
            <div className={cn("h-1 rounded-full transition-colors duration-300", i <= step ? "bg-brand" : "bg-border")} />
            <p className={cn("mt-3 flex items-center gap-2 text-[0.8rem]", i === step ? "font-medium text-foreground" : "text-muted-foreground")}>
              <span className="font-mono">{String(i + 1).padStart(2, "0")}</span>
              <span className="hidden sm:inline">{s.title}</span>
              {i < step && <Check className="size-3.5 text-brand" aria-hidden="true" />}
            </p>
          </li>
        ))}
      </ol>

      <h2 ref={headingRef} tabIndex={-1} className="type-h3 outline-none">
        <span className="sr-only">
          Step {step + 1} of {steps.length}:{" "}
        </span>
        {steps[step]!.title}
      </h2>

      <div className="mt-8">
        {step === 0 && (
          <div className="grid gap-6 sm:grid-cols-2">
            <Field id="fullName" label="Full name" error={errors.fullName?.message}>
              <input className={inputClass} autoComplete="name" {...register("fullName")} />
            </Field>
            <Field id="email" label="Business email" error={errors.email?.message}>
              <input className={inputClass} type="email" autoComplete="email" inputMode="email" {...register("email")} />
            </Field>
            <Field id="company" label="Company" optional error={errors.company?.message}>
              <input className={inputClass} autoComplete="organization" {...register("company")} />
            </Field>
            <Field id="country" label="Country" error={errors.country?.message}>
              <select className={selectClass} autoComplete="country-name" {...register("country")}>
                <option value="">Select your country</option>
                {countries.map((c) => (
                  <option key={c.code} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="phone" label="Phone" optional hint="Include your country code, e.g. +44 20 7946 0000" error={errors.phone?.message}>
              <input className={inputClass} type="tel" autoComplete="tel" inputMode="tel" {...register("phone")} />
            </Field>
            <Field id="websiteUrl" label="Current website" optional error={errors.websiteUrl?.message}>
              <input className={inputClass} type="url" inputMode="url" placeholder="yourcompany.com" {...register("websiteUrl")} />
            </Field>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-10">
            <fieldset>
              <legend className="text-[0.9rem] font-medium">Which services do you need?</legend>
              <p className="mt-1 text-[0.8rem] text-muted-foreground">Choose all that apply — we will help refine this later.</p>
              <div className="mt-5 space-y-6">
                {serviceGroups.map((group) => (
                  <div key={group.id}>
                    <p className="type-eyebrow mb-3 text-muted-foreground">{group.title}</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {serviceIndex
                        .filter((s) => s.group === group.id)
                        .map((service) => {
                          const checked = selectedServices.includes(service.slug);
                          return (
                            <label
                              key={service.slug}
                              className={cn(
                                "flex min-h-11 cursor-pointer items-center gap-3 rounded-[10px] border px-3.5 py-2.5 text-[0.9rem] transition-colors",
                                checked ? "border-brand bg-brand-soft" : "border-border hover:border-foreground/25",
                              )}
                            >
                              <input type="checkbox" value={service.slug} className="size-4 accent-[var(--brand)]" {...register("services")} />
                              {service.title}
                            </label>
                          );
                        })}
                    </div>
                  </div>
                ))}
              </div>
              {errors.services && (
                <p role="alert" className="mt-3 text-[0.825rem] text-destructive">
                  {errors.services.message}
                </p>
              )}
            </fieldset>

            <ChoiceGroup legend="Estimated budget (USD)" name="budget" options={budgetOptions} register={register} error={errors.budget?.message} watchValue={watch("budget")} />
            <ChoiceGroup legend="Expected timeline" name="timeline" options={timelineOptions} register={register} error={errors.timeline?.message} watchValue={watch("timeline")} />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-8">
            <Field
              id="description"
              label="Tell us about the project"
              hint="Goals, users, key features, and anything you already have (designs, an existing product, documents)."
              error={errors.description?.message}
            >
              <textarea className={textareaClass} rows={7} {...register("description")} />
            </Field>
            <ChoiceGroup
              legend="Preferred contact method"
              name="preferredContact"
              options={contactMethodOptions}
              register={register}
              error={errors.preferredContact?.message}
              watchValue={watch("preferredContact")}
              columns={4}
            />
            <div>
              <label className="flex items-start gap-3 text-[0.9rem] leading-relaxed">
                <input
                  type="checkbox"
                  className="mt-1 size-4 shrink-0 accent-[var(--brand)]"
                  aria-invalid={errors.privacyAccepted ? true : undefined}
                  aria-describedby={errors.privacyAccepted ? "privacy-error" : undefined}
                  {...register("privacyAccepted")}
                />
                <span>
                  I agree that my details will be used to respond to this enquiry, as described in the{" "}
                  <Link href="/legal/privacy-policy" target="_blank" className="link-underline">
                    privacy policy
                  </Link>
                  .
                </span>
              </label>
              {errors.privacyAccepted && (
                <p id="privacy-error" role="alert" className="mt-2 text-[0.825rem] text-destructive">
                  {errors.privacyAccepted.message}
                </p>
              )}
            </div>
            <HumanCheck onToken={setToken} />
          </div>
        )}
      </div>

      {serverError && (
        <div className="mt-8">
          <FormAlert>{serverError}</FormAlert>
        </div>
      )}

      <div className="mt-10 flex items-center justify-between gap-4 border-t border-border pt-6">
        {step > 0 ? (
          <Button type="button" variant="ghost" size="md" onClick={() => setStep((s) => s - 1)}>
            <ArrowLeft className="size-4" aria-hidden="true" /> Back
          </Button>
        ) : (
          <span className="text-[0.8rem] text-muted-foreground">Takes about 3 minutes</span>
        )}
        {/* Distinct keys: React must not reuse the "Continue" element as the submit
            button, or the click that advances to the last step would submit the form. */}
        {step < steps.length - 1 ? (
          <Button key="continue" type="button" size="xl" onClick={next}>
            Continue <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        ) : (
          <Button key="submit" type="submit" size="xl" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Sending…
              </>
            ) : (
              <>
                Send enquiry <ArrowRight className="size-4" aria-hidden="true" />
              </>
            )}
          </Button>
        )}
      </div>
    </form>
  );
}

function ChoiceGroup({
  legend,
  name,
  options,
  register,
  error,
  watchValue,
  columns = 3,
}: {
  legend: string;
  name: "budget" | "timeline" | "preferredContact";
  options: readonly { value: string; label: string }[];
  register: ReturnType<typeof useForm<QuoteInput>>["register"];
  error?: string;
  watchValue?: string;
  columns?: 3 | 4;
}) {
  return (
    <fieldset aria-describedby={error ? `${name}-error` : undefined}>
      <legend className="text-[0.9rem] font-medium">{legend}</legend>
      <div className={cn("mt-4 grid gap-2 sm:grid-cols-2", columns === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4")}>
        {options.map((option) => {
          const checked = watchValue === option.value;
          return (
            <label
              key={option.value}
              className={cn(
                "flex min-h-11 cursor-pointer items-center gap-3 rounded-[10px] border px-3.5 py-2.5 text-[0.9rem] transition-colors",
                checked ? "border-brand bg-brand-soft" : "border-border hover:border-foreground/25",
              )}
            >
              <input type="radio" value={option.value} className="size-4 accent-[var(--brand)]" {...register(name)} />
              {option.label}
            </label>
          );
        })}
      </div>
      {error && (
        <p id={`${name}-error`} role="alert" className="mt-3 text-[0.825rem] text-destructive">
          {error}
        </p>
      )}
    </fieldset>
  );
}
