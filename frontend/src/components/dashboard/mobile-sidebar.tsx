"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { SidebarBrand, SidebarNav } from "@/components/dashboard/sidebar";
import type { DashboardNavItem } from "@/components/dashboard/nav";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function MobileSidebar({ sections }: { sections: { section: string; items: DashboardNavItem[] }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-lg" className="lg:hidden" aria-label="Open navigation">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 p-5">
        <SheetTitle className="sr-only">Dashboard navigation</SheetTitle>
        <SheetDescription className="sr-only">Sections of the agency dashboard</SheetDescription>
        <SidebarBrand />
        <div className="mt-8">
          <SidebarNav sections={sections} onNavigate={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
