"use client";

import { useId, useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { apiUrl, postJson } from "@/lib/api/client";
import { cn } from "@/lib/utils";

type State = { status: "idle" | "loading" | "success" | "error"; message?: string };

export function NewsletterForm({ source, className }: { source: string; className?: string }) {
  const id = useId();
  const [state, setState] = useState<State>({ status: "idle" });

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState({ status: "error", message: "Enter a valid email address." });
      return;
    }
    setState({ status: "loading" });
    const result = await postJson<{ status: string }>(apiUrl("/v1/newsletter"), {
      email,
      source,
      company: String(form.get("company") ?? ""),
    });
    if (result.ok) {
      setState({ status: "success", message: "You're subscribed. Thanks for reading." });
      event.currentTarget?.reset?.();
    } else {
      setState({ status: "error", message: result.error.message });
    }
  }

  if (state.status === "success") {
    return (
      <p role="status" className="flex items-center gap-2 text-[0.9rem] text-white/80">
        <Check className="size-4 text-emerald-400" aria-hidden="true" />
        {state.message}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className={cn("relative", className)}>
      <label htmlFor={`${id}-email`} className="sr-only">
        Email address
      </label>
      {/* Honeypot: hidden from people, tempting for bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${id}-company`}>Company</label>
        <input id={`${id}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="flex h-12 items-center rounded-[10px] border border-white/15 bg-white/[0.04] p-1 transition-colors focus-within:border-white/35">
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@company.com"
          aria-invalid={state.status === "error" || undefined}
          aria-describedby={state.status === "error" ? `${id}-msg` : undefined}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-[0.95rem] text-white placeholder:text-white/35 focus:outline-none"
        />
        <button
          type="submit"
          disabled={state.status === "loading"}
          className="inline-flex h-full items-center gap-1.5 rounded-[7px] bg-white px-4 text-[0.875rem] font-medium text-ink transition-colors hover:bg-white/90 disabled:opacity-70"
        >
          {state.status === "loading" ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          Subscribe
          {state.status !== "loading" && <ArrowRight className="size-4" aria-hidden="true" />}
        </button>
      </div>
      {state.status === "error" && (
        <p id={`${id}-msg`} role="alert" className="mt-2 text-[0.85rem] text-red-300">
          {state.message}
        </p>
      )}
    </form>
  );
}
