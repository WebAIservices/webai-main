import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { dashboardNav } from "@/components/dashboard/nav";
import { MobileSidebar } from "@/components/dashboard/mobile-sidebar";
import { SidebarBrand, SidebarNav } from "@/components/dashboard/sidebar";
import { Button } from "@/components/ui/button";
import { signOut } from "@/features/auth/actions";
import { can, roleLabels } from "@agency/shared/lib/auth/permissions";
import { authMode, requireMember } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Dashboard" },
  robots: { index: false, follow: false, nocache: true },
};

async function DashboardFrame({ children }: { children: React.ReactNode }) {
  const member = await requireMember();
  const sections = dashboardNav
    .map((s) => ({ ...s, items: s.items.filter((i) => can(member.role, i.permission)) }))
    .filter((s) => s.items.length > 0);
  const demo = authMode() === "demo";

  return (
    <div className="min-h-dvh bg-paper-soft">
      {demo && (
        <div role="note" className="bg-warning/10 px-4 py-2 text-center text-[0.8rem] text-warning">
          Development demo mode — fictional data stored by the API in <code className="font-mono">backend/.data/</code>. Configure Supabase to use real data.
        </div>
      )}
      <div className="flex">
        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border bg-sidebar px-3 py-5 lg:flex">
          <SidebarBrand />
          <div className="mt-8 flex-1 overflow-y-auto">
            <SidebarNav sections={sections} />
          </div>
          <Link href="/" className="px-3 text-[0.8rem] text-muted-foreground hover:text-foreground">
            ← View website
          </Link>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-border bg-background/90 px-4 backdrop-blur sm:px-6">
            <div className="flex items-center gap-2">
              <MobileSidebar sections={sections} />
              <span className="text-[0.85rem] text-muted-foreground lg:hidden">Studio CRM</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden text-right sm:block">
                <span className="block text-[0.85rem] leading-tight font-medium">{member.fullName}</span>
                <span className="block font-mono text-[0.68rem] tracking-wide text-muted-foreground uppercase">{roleLabels[member.role]}</span>
              </span>
              <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-ink text-[0.8rem] font-medium text-white">
                {member.fullName.slice(0, 1)}
              </span>
              <form action={signOut}>
                <Button type="submit" variant="ghost" size="icon" aria-label="Sign out">
                  <LogOut className="size-4" />
                </Button>
              </form>
            </div>
          </header>
          <main id="main" className="px-4 py-8 sm:px-6 lg:px-10">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

/** Marks every dashboard route as intentionally request-time (private, per-user data). */
async function RequestTimeMarker() {
  await connection();
  return null;
}

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <>
      <Suspense fallback={<div className="min-h-dvh bg-paper-soft" />}>
        <DashboardFrame>{children}</DashboardFrame>
      </Suspense>
      <Suspense fallback={null}>
        <RequestTimeMarker />
      </Suspense>
    </>
  );
}
