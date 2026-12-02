import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { SignInForm } from "@/components/auth/auth-forms";
import { Button } from "@/components/ui/button";
import { demoSignIn } from "@/features/auth/actions";
import { roleLabels } from "@agency/shared/lib/auth/permissions";
import { authMode, demoMembers, getCurrentMember } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Team sign in" };

async function LoginContent({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;
  if (await getCurrentMember()) redirect(next?.startsWith("/dashboard") ? next : "/dashboard");
  const mode = authMode();

  if (mode === "unconfigured") {
    return (
      <>
        <h1 className="type-h3">Dashboard unavailable</h1>
        <p className="mt-3 text-muted-foreground">
          Authentication is not configured. Set the Supabase environment variables described in docs/DEPLOYMENT_GUIDE.md.
        </p>
      </>
    );
  }

  if (mode === "demo") {
    return (
      <>
        <p className="inline-flex rounded-md border border-warning/30 bg-warning/5 px-2.5 py-1 font-mono text-[0.7rem] tracking-wide text-warning uppercase">
          Development demo mode
        </p>
        <h1 className="type-h3 mt-5">Choose a demo role</h1>
        <p className="mt-2 text-[0.925rem] text-muted-foreground">
          Supabase is not configured, so the dashboard runs on local fictional data. This screen never appears in production.
        </p>
        <div className="mt-7 grid gap-2">
          {demoMembers.map((m) => (
            <form key={m.id} action={demoSignIn}>
              <input type="hidden" name="memberId" value={m.id} />
              <input type="hidden" name="next" value={next ?? ""} />
              <Button type="submit" variant="outline" size="xl" className="w-full justify-between">
                <span>{m.fullName}</span>
                <span className="font-mono text-[0.75rem] text-muted-foreground uppercase">{roleLabels[m.role]}</span>
              </Button>
            </form>
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <h1 className="type-h3">Sign in</h1>
      <p className="mt-2 mb-8 text-[0.925rem] text-muted-foreground">Access the agency dashboard.</p>
      <SignInForm next={next} />
    </>
  );
}

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <Suspense fallback={<div className="h-64" />}>
      <LoginContent searchParams={props.searchParams} />
    </Suspense>
  );
}
