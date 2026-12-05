"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { absoluteUrl } from "@agency/shared/config/site";
import { getSupabaseAuthConfig } from "@agency/shared/config/supabase";
import { authMode, DEMO_COOKIE, demoMembers } from "@/lib/auth/session";
import { apiRateLimit } from "@/lib/api/server";
import { reportPasswordSignIn } from "@/lib/supabase/auth-diagnostics";
import { getServerClient } from "@/lib/supabase/server";

export interface AuthFormState {
  error?: string;
  message?: string;
}

/** Only allow redirects back into the dashboard (prevents open redirects). */
function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/dashboard") && !next.startsWith("//") ? next : "/dashboard";
}

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? "unknown";
}

const credentials = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Enter your password.").max(200),
});

export async function signIn(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const config = getSupabaseAuthConfig();
  if (!config) return { error: "Sign-in is not configured." };
  const limit = await apiRateLimit("login", await clientIp(), { windowSeconds: 900, max: 10 });
  if (!limit.allowed) return { error: "Too many attempts. Please wait 15 minutes and try again." };

  const parsed = credentials.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your details." };

  const supabase = await getServerClient(config);
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  const message = reportPasswordSignIn(config, error);
  if (message) return { error: message };
  redirect(safeNext(formData.get("next")));
}

export async function requestPasswordReset(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  if (authMode() !== "supabase") return { error: "Password reset is not configured." };
  const limit = await apiRateLimit("reset", await clientIp(), { windowSeconds: 3600, max: 5 });
  if (!limit.allowed) return { error: "Too many requests. Please try again later." };
  const email = z.string().trim().toLowerCase().pipe(z.email()).safeParse(formData.get("email"));
  if (!email.success) return { error: "Enter a valid email address." };
  const supabase = await getServerClient();
  await supabase.auth.resetPasswordForEmail(email.data, { redirectTo: absoluteUrl("/auth/confirm?next=/auth/set-password") });
  // Same response whether or not the account exists.
  return { message: "If that email belongs to a team account, a reset link is on its way." };
}

const newPassword = z
  .object({
    password: z.string().min(12, "Use at least 12 characters.").max(200),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "Passwords do not match.", path: ["confirm"] });

export async function setPassword(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  if (authMode() !== "supabase") return { error: "Not configured." };
  const parsed = newPassword.safeParse({ password: formData.get("password"), confirm: formData.get("confirm") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const supabase = await getServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "Your link has expired. Request a new one." };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: error.message };
  redirect("/dashboard");
}

export async function signOut() {
  if (authMode() === "supabase") {
    const supabase = await getServerClient();
    await supabase.auth.signOut();
  }
  (await cookies()).delete(DEMO_COOKIE);
  redirect("/login");
}

/** DEVELOPMENT ONLY: choose a demo identity. Refuses outside demo mode. */
export async function demoSignIn(formData: FormData) {
  if (authMode() !== "demo") throw new Error("Demo sign-in is only available in development without Supabase.");
  const member = demoMembers.find((m) => m.id === formData.get("memberId"));
  if (!member) throw new Error("Unknown demo member");
  (await cookies()).set(DEMO_COOKIE, member.id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
  redirect(safeNext(formData.get("next")));
}
