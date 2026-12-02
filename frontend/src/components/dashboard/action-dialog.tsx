"use client";

import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { FormAlert } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { initialActionResult, type ActionResult } from "@agency/shared/features/crm/action-result";

type ServerAction = (prev: ActionResult, formData: FormData) => Promise<ActionResult>;

/**
 * Dialog wrapping a server action. Field errors are passed to the render
 * function so each input can show its own message.
 */
export function ActionDialog({
  trigger,
  title,
  description,
  action,
  submitLabel = "Save",
  successMessage = "Saved",
  children,
}: {
  trigger: ReactNode;
  title: string;
  description?: string;
  action: ServerAction;
  submitLabel?: string;
  successMessage?: string;
  children: (errors: Record<string, string>) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(action, initialActionResult);
  const lastNonce = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (state.ok && state.nonce !== lastNonce.current) {
      lastNonce.current = state.nonce;
      setOpen(false);
      toast.success(successMessage);
    }
  }, [state, successMessage]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <form action={formAction} className="grid gap-4">
          {children(state.fieldErrors ?? {})}
          {!state.ok && state.error && <FormAlert>{state.error}</FormAlert>}
          <DialogFooter>
            <Button type="button" variant="outline" size="md" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="md" disabled={pending}>
              {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Small form that runs a server action without a dialog (inline buttons, selects). */
export function InlineAction({
  action,
  children,
  className,
  successMessage,
}: {
  action: ServerAction;
  children: (pending: boolean) => ReactNode;
  className?: string;
  successMessage?: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialActionResult);
  const lastNonce = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (state.ok && state.nonce !== lastNonce.current) {
      lastNonce.current = state.nonce;
      if (successMessage) toast.success(successMessage);
    } else if (!state.ok && state.error) {
      toast.error(state.error);
    }
  }, [state, successMessage]);
  return (
    <form action={formAction} className={className}>
      {children(pending)}
    </form>
  );
}

/** A <select> that submits its form as soon as the value changes. */
export function AutoSubmitSelect({
  name,
  defaultValue,
  options,
  label,
  className,
}: {
  name: string;
  defaultValue: string;
  options: { value: string; label: string }[];
  label: string;
  className?: string;
}) {
  return (
    <select
      name={name}
      defaultValue={defaultValue}
      aria-label={label}
      onChange={(e) => e.currentTarget.form?.requestSubmit()}
      className={
        className ??
        "h-8 rounded-md border border-input bg-background px-2 text-[0.8rem] outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
      }
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}
