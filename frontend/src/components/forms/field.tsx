import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Label + control + hint + error, wired with aria-describedby / aria-invalid.
 * The single child control receives id and ARIA attributes automatically.
 */
export function Field({
  id,
  label,
  hint,
  error,
  optional,
  children,
  className,
}: {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  children: ReactElement<Record<string, unknown>>;
  className?: string;
}) {
  const describedBy = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(" ") || undefined;
  const control = isValidElement(children)
    ? cloneElement(children, { id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })
    : children;
  return (
    <div className={cn("grid content-start gap-2", className)}>
      <label htmlFor={id} className="text-[0.9rem] font-medium">
        {label}
        {optional && <span className="ml-1.5 font-normal text-muted-foreground">(optional)</span>}
      </label>
      {control}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-[0.8rem] text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-[0.825rem] text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClass =
  "h-11 w-full rounded-[10px] border border-input bg-background px-3.5 text-[0.95rem] outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/70 focus:border-brand focus:ring-3 focus:ring-brand/15 aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-destructive/10 disabled:opacity-60";

export const textareaClass = cn(inputClass, "h-auto min-h-36 py-3 leading-relaxed");

export const selectClass = cn(
  inputClass,
  "appearance-none bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%236b7280' stroke-width='1.6'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")] bg-[length:16px] bg-[right_0.85rem_center] bg-no-repeat pr-10",
);

/** Hidden field bots fill in and people never see. */
export function Honeypot({ register }: { register: Record<string, unknown> }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label htmlFor="company_website">Company website</label>
      <input id="company_website" type="text" tabIndex={-1} autoComplete="off" {...register} />
    </div>
  );
}

export function FormAlert({ tone = "error", children }: { tone?: "error" | "info"; children: ReactNode }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-xl border px-4 py-3 text-[0.9rem]",
        tone === "error" ? "border-destructive/30 bg-destructive/5 text-destructive" : "border-brand/25 bg-brand-soft text-foreground",
      )}
    >
      {children}
    </div>
  );
}
