"use client";

import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Embeds a Calendly / Cal.com (or similar) scheduling page only after the
 * visitor asks for it, so no third-party script or cookie loads by default.
 */
export function SchedulerEmbed({ url }: { url: string }) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <div className="rounded-2xl border border-border bg-paper-soft p-7">
        <CalendarDays className="size-6 text-brand" aria-hidden="true" />
        <p className="type-h4 mt-4">Book a 30-minute discovery call</p>
        <p className="mt-2 text-[0.925rem] text-muted-foreground">
          Pick a time that suits you. The scheduler is provided by a third party and loads when you open it.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button size="md" onClick={() => setOpen(true)}>
            Open the scheduler
          </Button>
          <Button asChild size="md" variant="outline">
            <a href={url} target="_blank" rel="noopener noreferrer">
              Open in a new tab
            </a>
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="overflow-hidden rounded-2xl border border-border">
      <iframe src={url} title="Book a discovery call" loading="lazy" className="h-[720px] w-full" />
    </div>
  );
}
