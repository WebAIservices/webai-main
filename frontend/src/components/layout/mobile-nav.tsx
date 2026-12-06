"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Accordion } from "radix-ui";
import { ArrowRight, ChevronDown, Menu } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { megaMenus, primaryLinks, quoteCta } from "@/config/navigation";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close after any navigation, including back/forward (adjusted during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-lg" className="lg:hidden" aria-label="Open menu">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <div className="flex h-[4.25rem] items-center border-b border-border px-5">
          <SheetTitle asChild>
            <span>
              <Logo />
            </span>
          </SheetTitle>
          <SheetDescription className="sr-only">Site navigation</SheetDescription>
        </div>

        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-5 py-3">
          <ul>
            <li className="border-b border-border">
              <SheetClose asChild>
                <Link href="/" className="flex min-h-12 items-center text-[1.05rem] font-medium">
                  Home
                </Link>
              </SheetClose>
            </li>
          </ul>
          <Accordion.Root type="single" collapsible>
            {megaMenus.map((menu) => (
              <Accordion.Item key={menu.id} value={menu.id} className="border-b border-border">
                <div className="flex items-center justify-between gap-2">
                  <SheetClose asChild>
                    <Link href={menu.href} aria-current={pathname === menu.href ? "page" : undefined} className="flex min-h-12 flex-1 items-center text-[1.05rem] font-medium">
                      {menu.label}
                    </Link>
                  </SheetClose>
                  <Accordion.Header>
                    <Accordion.Trigger aria-label={`${menu.label} menu`} className="group grid size-11 place-items-center rounded-md hover:bg-muted">
                      <ChevronDown
                        aria-hidden="true"
                        className="size-4 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180"
                      />
                    </Accordion.Trigger>
                  </Accordion.Header>
                </div>
                <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                  <div className="pb-4">
                    {menu.groups.map((group) => (
                      <div key={group.title} className="mt-2">
                        {menu.groups.length > 1 && <p className="type-eyebrow py-2 text-muted-foreground">{group.title}</p>}
                        <ul className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-x-4">
                          {group.links.map((link) => (
                            <li key={link.href}>
                              <SheetClose asChild>
                                <Link href={link.href} className="flex min-h-11 items-center text-[0.95rem] text-foreground/80">
                                  {link.label}
                                </Link>
                              </SheetClose>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                    <SheetClose asChild>
                      <Link
                        href={menu.overview.href}
                        className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-[0.95rem] font-medium text-brand"
                      >
                        {menu.overview.label}
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </SheetClose>
                  </div>
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
          <ul>
            {primaryLinks.map((link) => (
              <li key={link.href} className="border-b border-border">
                <SheetClose asChild>
                  <Link href={link.href} className="flex min-h-12 items-center text-[1.05rem] font-medium">
                    {link.label}
                  </Link>
                </SheetClose>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-border p-5">
          <SheetClose asChild>
            <Button asChild size="xl" className="w-full">
              <Link href={quoteCta.href}>
                {quoteCta.label}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}
