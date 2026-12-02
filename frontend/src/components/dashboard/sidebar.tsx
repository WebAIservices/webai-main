"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Building,
  Calendar,
  CheckSquare,
  FileText,
  Folder,
  Inbox,
  LayoutDashboard,
  type LucideIcon,
  Settings,
  Users,
  Wallet,
} from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import type { DashboardNavItem } from "@/components/dashboard/nav";
import { cn } from "@/lib/utils";

const icons: Record<string, LucideIcon> = {
  "layout-dashboard": LayoutDashboard,
  users: Users,
  inbox: Inbox,
  bell: Bell,
  calendar: Calendar,
  "file-text": FileText,
  building: Building,
  folder: Folder,
  "check-square": CheckSquare,
  wallet: Wallet,
  settings: Settings,
};

export function SidebarNav({ sections, onNavigate }: { sections: { section: string; items: DashboardNavItem[] }[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Dashboard" className="space-y-7">
      {sections.map((s) => (
        <div key={s.section}>
          <p className="type-eyebrow mb-2 px-3 text-[0.65rem] text-muted-foreground">{s.section}</p>
          <ul className="space-y-0.5">
            {s.items.map((item) => {
              const active = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href);
              const IconC = icons[item.icon] ?? LayoutDashboard;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-9 items-center gap-3 rounded-lg px-3 text-[0.875rem] transition-colors",
                      active ? "bg-sidebar-accent font-medium text-foreground" : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
                    )}
                  >
                    <IconC className="size-4" aria-hidden="true" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function SidebarBrand() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5 px-3" aria-label="Dashboard home">
      <LogoMark className="size-6" />
      <span className="font-heading text-[0.95rem] font-semibold">Studio CRM</span>
    </Link>
  );
}
