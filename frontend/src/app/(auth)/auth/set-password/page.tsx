import type { Metadata } from "next";
import { SetPasswordForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Set your password" };

export default function SetPasswordPage() {
  return (
    <>
      <h1 className="type-h3">Set your password</h1>
      <p className="mt-2 mb-8 text-[0.925rem] text-muted-foreground">Choose a password for your team account.</p>
      <SetPasswordForm />
    </>
  );
}
