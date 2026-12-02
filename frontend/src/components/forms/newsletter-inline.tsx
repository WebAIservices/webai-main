"use client";

import { useId, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { inputClass } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { apiUrl, postJson } from "@/lib/api/client";

/** Light-surface variant of the newsletter sign-up (used on careers). */
export function NewsletterInline({ source, buttonLabel = "Subscribe" }: { source: string; buttonLabel?: string }) {
  const id = useId();
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    setStatus("loading");
    const result = await postJson(apiUrl("/v1/newsletter"), { email, source });
    if (result.ok) {
      setStatus("done");
    } else {
      setStatus("error");
      setMessage(result.error.fields?.email ?? result.error.message);
    }
  }

  if (status === "done") {
    return (
      <p role="status" className="flex items-center gap-2 font-medium">
        <Check className="size-4 text-brand" aria-hidden="true" /> Thanks — we will email you when a role opens.
      </p>
    );
  }
  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor={id} className="text-[0.9rem] font-medium">
        Email address
      </label>
      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
        <input id={id} name="email" type="email" required autoComplete="email" className={inputClass} aria-invalid={status === "error" || undefined} aria-describedby={status === "error" ? `${id}-err` : undefined} />
        <Button type="submit" size="xl" disabled={status === "loading"} className="shrink-0">
          {status === "loading" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {buttonLabel}
        </Button>
      </div>
      {status === "error" && (
        <p id={`${id}-err`} role="alert" className="mt-2 text-[0.825rem] text-destructive">
          {message}
        </p>
      )}
    </form>
  );
}
