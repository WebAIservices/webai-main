"use client";

import { siteConfig } from "@agency/shared/config/site";
import Image from "next/image";
import Link from "next/link";
import { externalLinkProps } from "@/lib/project-url";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NavigationMenu } from "radix-ui";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Icon } from "@/components/icons";
import { MobileNav } from "@/components/layout/mobile-nav";
import { Button } from "@/components/ui/button";
import { megaMenus, primaryLinks, quoteCta, type NavMenu } from "@/config/navigation";
import { cn } from "@/lib/utils";

export interface FeaturedProjectTeaser {
  title: string;
  tagline: string;
  href: string;
  label: string;
  image?: { src: string; alt: string };
}

export function SiteHeader({ featuredProject }: { featuredProject?: FeaturedProjectTeaser }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close any open panel after navigation (state adjusted during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpenMenu("");
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));
  const panelOpen = openMenu !== "";

  return (
    <>
      <a
        href="#main"
        className="fixed top-3 left-3 z-[60] -translate-y-20 rounded-md bg-ink px-4 py-2 text-sm text-white transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <header
        className={cn(
          "sticky top-0 z-50 w-full border-b transition-[background-color,border-color,box-shadow] duration-300",
          scrolled || panelOpen
            ? "border-border bg-background/92 shadow-[0_1px_0_rgb(0_0_0/0.02)] backdrop-blur-xl backdrop-saturate-150"
            : "border-transparent bg-background",
        )}
      >
        <div className="container-page flex h-[4.25rem] items-center justify-between gap-6">
          <Link href="/" aria-label={`${siteConfig.name} — home`} className="rounded-md">
            <Logo className="lg:max-[1152px]:hidden" />
            <Logo compact className="hidden size-8 lg:max-[1152px]:block" />
          </Link>

          <NavigationMenu.Root
            value={openMenu}
            onValueChange={setOpenMenu}
            delayDuration={80}
            skipDelayDuration={300}
            className="hidden lg:block"
            aria-label="Main"
          >
            <NavigationMenu.List className="flex items-center gap-0.5">
              {megaMenus.map((menu) => (
                  <NavigationMenu.Item key={menu.id} value={menu.id}>
                    <NavigationMenu.Trigger
                      asChild
                      className={cn(
                        "group inline-flex h-9 items-center gap-1 rounded-md px-3 text-[0.9rem] font-medium text-foreground/80 transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:text-foreground",
                        isActive(menu.href) && "text-foreground",
                      )}
                    >
                      <Link
                        href={menu.href}
                        aria-current={pathname === menu.href ? "page" : undefined}
                        onNavigate={() => setOpenMenu("")}
                        onKeyDown={(event) => {
                          if (event.key === "ArrowDown" && openMenu !== menu.id) {
                            event.preventDefault();
                            setOpenMenu(menu.id);
                          }
                        }}
                      >
                        {menu.label}
                        <ChevronDown
                          aria-hidden="true"
                          className="size-3.5 opacity-60 transition-transform duration-200 group-data-[state=open]:rotate-180"
                        />
                      </Link>
                    </NavigationMenu.Trigger>
                    <NavigationMenu.Content className="w-full data-[motion^=from-]:animate-in data-[motion^=from-]:fade-in data-[motion^=to-]:animate-out data-[motion^=to-]:fade-out">
                      <MegaPanel menu={menu} featuredProject={featuredProject} />
                    </NavigationMenu.Content>
                  </NavigationMenu.Item>
              ))}
              {primaryLinks.map((link) => (
                <NavigationMenu.Item key={link.href}>
                  <NavigationMenu.Link asChild active={isActive(link.href)}>
                    <Link
                      href={link.href}
                      className={cn(
                        "inline-flex h-9 items-center rounded-md px-3 text-[0.9rem] font-medium text-foreground/80 transition-colors hover:text-foreground data-[active]:text-foreground",
                      )}
                    >
                      {link.label}
                    </Link>
                  </NavigationMenu.Link>
                </NavigationMenu.Item>
              ))}
            </NavigationMenu.List>

            <div className="absolute inset-x-0 top-full flex justify-center">
              <NavigationMenu.Viewport className="relative h-[var(--radix-navigation-menu-viewport-height)] w-full origin-top overflow-hidden border-b border-border bg-background shadow-[0_24px_48px_-24px_rgb(11_17_32/0.18)] transition-[height] duration-300 ease-out data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=open]:animate-in data-[state=open]:fade-in" />
            </div>
          </NavigationMenu.Root>

          <div className="flex items-center gap-2">
            <Button asChild size="md" className="hidden sm:inline-flex">
              <Link href={quoteCta.href}>
                {quoteCta.label}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <MobileNav />
          </div>
        </div>
      </header>
    </>
  );
}

function MegaPanel({ menu, featuredProject }: { menu: NavMenu; featuredProject?: FeaturedProjectTeaser }) {
  return (
    <div className="container-page grid gap-10 py-10 lg:grid-cols-12">
      <div className="lg:col-span-3">
        <p className="type-eyebrow text-muted-foreground">{menu.label}</p>
        <p className="mt-4 max-w-[16rem] text-[0.95rem] leading-relaxed text-muted-foreground">{panelIntro[menu.id]}</p>
        <NavigationMenu.Link asChild>
          <Link
            href={menu.overview.href}
            className="group/ov mt-6 inline-flex items-center gap-1.5 text-[0.9rem] font-medium text-foreground hover:text-brand"
          >
            {menu.overview.label}
            <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover/ov:translate-x-0.5" />
          </Link>
        </NavigationMenu.Link>
      </div>

      <div className="lg:col-span-9">
        {menu.id === "services" && <ServicesPanel menu={menu} />}
        {menu.id === "technologies" && <TechnologiesPanel menu={menu} />}
        {menu.id === "industries" && <IndustriesPanel menu={menu} />}
        {menu.id === "portfolio" && <PortfolioPanel menu={menu} featuredProject={featuredProject} />}
        {menu.id === "company" && <CompanyPanel menu={menu} />}
      </div>
    </div>
  );
}

const panelIntro: Record<NavMenu["id"], string> = {
  services: "Twenty services across product engineering, applied AI and the work that keeps software healthy after launch.",
  technologies: "A deliberately focused stack. We choose tools for longevity and hiring depth, not novelty.",
  industries: "Software shaped around how each industry actually operates — its data, workflows and regulations.",
  portfolio: "Explore founder-built projects and reviews of live business websites.",
  company: "A founder-led studio. You work directly with the people who design, build and support your product.",
};

function PanelLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <NavigationMenu.Link asChild>
      <Link
        href={href}
        className={cn(
          "group/link flex items-center gap-3 rounded-md py-1.5 text-[0.9rem] text-foreground/85 transition-colors outline-none hover:text-brand focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
      >
        {children}
      </Link>
    </NavigationMenu.Link>
  );
}

function ServicesPanel({ menu }: { menu: NavMenu }) {
  return (
    <div className="grid gap-x-10 gap-y-8 md:grid-cols-3">
      {menu.groups.map((group) => (
        <div key={group.title}>
          <p className="font-heading text-[0.95rem] font-medium">{group.title}</p>
          <p className="mt-1 mb-4 min-h-[2.5rem] text-[0.8rem] leading-snug text-muted-foreground">{group.description}</p>
          <ul className="space-y-0.5 border-t border-border pt-3">
            {group.links.map((link) => (
              <li key={link.href}>
                <PanelLink href={link.href}>
                  <Icon name={link.icon} className="size-4 text-muted-foreground transition-colors group-hover/link:text-brand" />
                  {link.label}
                </PanelLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function TechnologiesPanel({ menu }: { menu: NavMenu }) {
  return (
    <div className="grid grid-cols-2 gap-x-8 gap-y-7 md:grid-cols-4">
      {menu.groups.map((group) => (
        <div key={group.title}>
          <p className="type-eyebrow mb-3 text-muted-foreground">{group.title}</p>
          <ul className="space-y-0">
            {group.links.map((link) => (
              <li key={link.href}>
                <PanelLink href={link.href} className="py-1">
                  {link.label}
                </PanelLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function IndustriesPanel({ menu }: { menu: NavMenu }) {
  const links = menu.groups[0]?.links ?? [];
  return (
    <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2 md:grid-cols-3">
      {links.map((link) => (
        <li key={link.href}>
          <PanelLink href={link.href} className="py-2">
            <Icon name={link.icon} className="size-4 text-muted-foreground transition-colors group-hover/link:text-brand" />
            {link.label}
          </PanelLink>
        </li>
      ))}
    </ul>
  );
}

function PortfolioPanel({ menu, featuredProject }: { menu: NavMenu; featuredProject?: FeaturedProjectTeaser }) {
  const links = menu.groups[0]?.links ?? [];
  return (
    <div className="grid gap-10 md:grid-cols-9">
      <ul className="grid content-start gap-x-8 gap-y-1 sm:grid-cols-2 md:col-span-5">
        {links.map((link) => (
          <li key={link.href}>
            <PanelLink href={link.href} className="py-2">
              {link.label}
            </PanelLink>
          </li>
        ))}
      </ul>
      {featuredProject && (
        <NavigationMenu.Link asChild>
          <Link
            href={featuredProject.href}
            {...externalLinkProps(featuredProject.href)}
            className="group/feat block rounded-xl border border-border p-3 transition-colors hover:border-foreground/20 md:col-span-4"
          >
            {featuredProject.image && (
              <div className="relative aspect-[16/9] overflow-hidden rounded-lg bg-muted">
                <Image
                  src={featuredProject.image.src}
                  alt={featuredProject.image.alt}
                  fill
                  sizes="360px"
                  className="object-cover object-top transition-transform duration-500 group-hover/feat:scale-[1.02]"
                />
              </div>
            )}
            <p className="type-eyebrow mt-4 text-muted-foreground">{featuredProject.label}</p>
            <p className="mt-2 font-heading text-[1.05rem] font-medium">{featuredProject.title}</p>
            <p className="mt-1 text-[0.85rem] text-muted-foreground">{featuredProject.tagline}</p>
          </Link>
        </NavigationMenu.Link>
      )}
    </div>
  );
}

function CompanyPanel({ menu }: { menu: NavMenu }) {
  const links = menu.groups[0]?.links ?? [];
  return (
    <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2 md:grid-cols-3">
      {links.map((link) => (
        <li key={link.href}>
          <NavigationMenu.Link asChild>
            <Link
              href={link.href}
              className="group/link block rounded-lg p-3 -mx-3 transition-colors outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="block text-[0.92rem] font-medium group-hover/link:text-brand">{link.label}</span>
              {link.description && <span className="mt-0.5 block text-[0.8rem] text-muted-foreground">{link.description}</span>}
            </Link>
          </NavigationMenu.Link>
        </li>
      ))}
    </ul>
  );
}
