import type { ReactNode } from "react";
import { inputClass, selectClass, textareaClass } from "@/components/forms/field";
import { cn } from "@/lib/utils";

/** Compact labelled inputs for dashboard dialogs (plain form posts to server actions). */
export function DField({ label, name, error, children, className }: { label: string; name: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("grid gap-1.5", className)}>
      <label htmlFor={`f-${name}`} className="text-[0.825rem] font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="text-[0.78rem] text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

const small = "h-10 text-[0.9rem]";

export function DInput({ name, error, ...props }: React.ComponentProps<"input"> & { name: string; error?: string }) {
  return <input id={`f-${name}`} name={name} aria-invalid={error ? true : undefined} className={cn(inputClass, small)} {...props} />;
}

export function DTextarea({ name, error, ...props }: React.ComponentProps<"textarea"> & { name: string; error?: string }) {
  return <textarea id={`f-${name}`} name={name} aria-invalid={error ? true : undefined} className={cn(textareaClass, "min-h-24 text-[0.9rem]")} {...props} />;
}

export function DSelect({
  name,
  options,
  error,
  placeholder,
  ...props
}: React.ComponentProps<"select"> & { name: string; options: { value: string; label: string }[]; error?: string; placeholder?: string }) {
  return (
    <select id={`f-${name}`} name={name} aria-invalid={error ? true : undefined} className={cn(selectClass, small)} {...props}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
