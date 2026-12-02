"use client";

import { useActionState, useState } from "react";
import { Loader2 } from "lucide-react";
import { FormAlert, inputClass } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { requestPasswordReset, setPassword, signIn, type AuthFormState } from "@/features/auth/actions";

export function SignInForm({ next }: { next?: string }) {
  const [mode, setMode] = useState<"signin" | "reset">("signin");
  const [state, action, pending] = useActionState<AuthFormState, FormData>(mode === "signin" ? signIn : requestPasswordReset, {});
  return (
    <form action={action} className="grid gap-5">
      <input type="hidden" name="next" value={next ?? ""} />
      <div className="grid gap-2">
        <label htmlFor="email" className="text-[0.9rem] font-medium">
          Work email
        </label>
        <input id="email" name="email" type="email" autoComplete="username" required className={inputClass} />
      </div>
      {mode === "signin" && (
        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="text-[0.9rem] font-medium">
              Password
            </label>
            <button type="button" onClick={() => setMode("reset")} className="text-[0.825rem] text-muted-foreground hover:text-foreground">
              Forgot password?
            </button>
          </div>
          <input id="password" name="password" type="password" autoComplete="current-password" required className={inputClass} />
        </div>
      )}
      {state.error && <FormAlert>{state.error}</FormAlert>}
      {state.message && <FormAlert tone="info">{state.message}</FormAlert>}
      <Button type="submit" size="xl" disabled={pending}>
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
        {mode === "signin" ? "Sign in" : "Send reset link"}
      </Button>
      {mode === "reset" && (
        <button type="button" onClick={() => setMode("signin")} className="text-[0.875rem] text-muted-foreground hover:text-foreground">
          Back to sign in
        </button>
      )}
    </form>
  );
}

export function SetPasswordForm() {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(setPassword, {});
  return (
    <form action={action} className="grid gap-5">
      <div className="grid gap-2">
        <label htmlFor="password" className="text-[0.9rem] font-medium">
          New password
        </label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={12} required className={inputClass} />
        <p className="text-[0.8rem] text-muted-foreground">At least 12 characters. A passphrase works well.</p>
      </div>
      <div className="grid gap-2">
        <label htmlFor="confirm" className="text-[0.9rem] font-medium">
          Confirm password
        </label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" required className={inputClass} />
      </div>
      {state.error && <FormAlert>{state.error}</FormAlert>}
      <Button type="submit" size="xl" disabled={pending}>
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
        Save password
      </Button>
    </form>
  );
}
