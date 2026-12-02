import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/brand/logo";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main id="main" className="relative grid min-h-dvh place-items-center bg-paper-soft px-4 py-16">
      <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_50%_50%_at_50%_40%,black,transparent)]" />
      <div className="relative w-full max-w-md">
        <Link href="/" className="mb-10 inline-flex" aria-label="Back to the website">
          <Logo />
        </Link>
        <div className="rounded-2xl border border-border bg-background p-7 shadow-[0_30px_60px_-40px_rgb(11_17_32/0.3)] sm:p-9">{children}</div>
        <p className="mt-6 text-center text-[0.8rem] text-muted-foreground">Team access only. Accounts are created by invitation.</p>
      </div>
    </main>
  );
}
