import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { CtaLink } from "@/components/marketing/primitives";

export default function NotFound() {
  return (
    <main id="main" className="relative flex min-h-dvh flex-col">
      <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_50%_50%_at_50%_40%,black,transparent)]" />
      <div className="container-page relative py-8">
        <Link href="/" aria-label="Home">
          <Logo />
        </Link>
      </div>
      <div className="container-page relative flex flex-1 flex-col justify-center pb-24">
        <p className="type-meta text-brand">Error 404</p>
        <h1 className="type-display mt-6 max-w-[14ch]">This page is not part of the build.</h1>
        <p className="type-lead mt-6 max-w-xl text-muted-foreground">
          The link may be outdated, or the page may have moved. Here are a few good places to continue.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <CtaLink href="/">Back to home</CtaLink>
          <CtaLink href="/services" variant="outline">
            Browse services
          </CtaLink>
          <CtaLink href="/get-quote" variant="ghost">
            Get a Quote
          </CtaLink>
        </div>
      </div>
    </main>
  );
}
