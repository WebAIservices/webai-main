import Link from "next/link";
import { Suspense } from "react";
import { Badge, EmptyState, PageHeader, Panel } from "@/components/dashboard/ui";
import { selectClass } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { serviceTitle } from "@agency/shared/content/taxonomy";
import { budgetOptions, contactMethodOptions, inquiryCategoryOptions, labelFor, timelineOptions } from "@agency/shared/lib/validation/schemas";
import { formatDateTime } from "@agency/shared/lib/format";
import { cn } from "@/lib/utils";
import type { EmailDeliveryStatus } from "@agency/shared/types/database";
import { listEnquiries, listLeads } from "@/lib/api/crm";
import { requireMember } from "@/lib/auth/session";

export const metadata = { title: "Enquiries" };

function EmailBadge({ label, status }: { label: string; status: EmailDeliveryStatus }) {
  const tone = status === "sent" ? "green" : status === "failed" ? "red" : status === "skipped" ? "amber" : "neutral";
  const text = status === "failed" ? "email failed" : status === "skipped" ? "email skipped" : status;
  return (
    <Badge tone={tone}>
      {label}: {text}
    </Badge>
  );
}

async function Enquiries({ searchParams }: { searchParams: PageProps<"/dashboard/enquiries">["searchParams"] }) {
  const sp = await searchParams;
  const type = sp.type === "quote" || sp.type === "contact" ? sp.type : undefined;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : "";
  await requireMember("enquiries:read");
  const [enquiries, leads] = await Promise.all([
    listEnquiries({ type, q }),
    listLeads(),
  ]);
  const sel = cn(selectClass, "h-9 w-auto min-w-36 text-[0.85rem]");

  return (
    <>
      <PageHeader title="Enquiries" description="Every submission from the website's quote and contact forms, with email delivery status. Each one is linked to a lead." />
      <form method="get" className="mb-5 flex flex-wrap gap-2" role="search" aria-label="Filter enquiries">
        <input name="q" defaultValue={q} placeholder="Search name, email, message" aria-label="Search enquiries" className={cn(sel, "min-w-60 bg-none pr-3")} />
        <select name="type" defaultValue={type ?? ""} aria-label="Type" className={sel}>
          <option value="">All types</option>
          <option value="quote">Quote requests</option>
          <option value="contact">Contact messages</option>
        </select>
        <Button type="submit" size="md" variant="ink">
          Apply
        </Button>
      </form>

      <Panel>
        {enquiries.length === 0 ? (
          <EmptyState title="No enquiries" description="Submissions from the contact and quote forms will appear here." />
        ) : (
          <ul className="divide-y divide-border">
            {enquiries.map((e) => {
              const lead = leads.find((l) => l.id === e.lead_id);
              const failed = e.confirmation_email_status === "failed" || e.notification_email_status === "failed";
              return (
                <li key={e.id}>
                  <details className="group">
                    <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-muted/40">
                      <span className="min-w-0">
                        <span className="block font-medium">
                          {e.full_name} {e.company && <span className="font-normal text-muted-foreground">· {e.company}</span>}
                        </span>
                        <span className="block text-[0.78rem] text-muted-foreground">
                          {e.email} · {formatDateTime(e.created_at)}
                        </span>
                      </span>
                      <span className="flex flex-wrap items-center gap-2">
                        {failed && <Badge tone="red">Email failed</Badge>}
                        {e.budget && <Badge>{labelFor(budgetOptions, e.budget)}</Badge>}
                        <Badge tone={e.type === "quote" ? "violet" : "neutral"}>{e.type === "quote" ? "Quote" : "Contact"}</Badge>
                      </span>
                    </summary>
                    <div className="grid gap-6 border-t border-border bg-paper-soft px-5 py-5 text-[0.875rem] lg:grid-cols-3">
                      <div className="lg:col-span-2">
                        <p className="text-[0.75rem] font-medium tracking-wide text-muted-foreground uppercase">Message</p>
                        <p className="mt-2 leading-relaxed whitespace-pre-wrap">{e.message ?? "—"}</p>
                      </div>
                      <dl className="grid gap-2">
                        {(
                          [
                            ["Services", e.services?.length ? e.services.map((s) => serviceTitle(s) ?? s).join(", ") : null],
                            ["Budget", e.budget ? labelFor(budgetOptions, e.budget) : null],
                            ["Timeline", e.timeline ? labelFor(timelineOptions, e.timeline) : null],
                            ["Topic", e.inquiry_category ? labelFor(inquiryCategoryOptions, e.inquiry_category) : null],
                            ["Preferred contact", e.preferred_contact ? labelFor(contactMethodOptions, e.preferred_contact) : null],
                            ["Phone", e.phone],
                            ["Country", e.country],
                            ["Website", e.website_url],
                            ["Source page", e.source_page],
                            ["UTM", e.utm && typeof e.utm === "object" && Object.keys(e.utm).length ? Object.entries(e.utm).map(([k, v]) => `${k}=${String(v)}`).join(", ") : null],
                          ] as [string, string | null][]
                        )
                          .filter(([, v]) => v)
                          .map(([k, v]) => (
                            <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-2">
                              <dt className="text-muted-foreground">{k}</dt>
                              <dd className="min-w-0 break-words">{v}</dd>
                            </div>
                          ))}
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <EmailBadge label="Client" status={e.confirmation_email_status} />
                          <EmailBadge label="Team" status={e.notification_email_status} />
                        </div>
                        {e.email_error && <p className="text-[0.78rem] text-muted-foreground">{e.email_error}</p>}
                        {lead && (
                          <Link href={`/dashboard/leads/${lead.id}`} className="mt-2 font-medium text-brand hover:underline">
                            Open lead →
                          </Link>
                        )}
                      </dl>
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </>
  );
}

export default function EnquiriesPage(props: PageProps<"/dashboard/enquiries">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
      <Enquiries searchParams={props.searchParams} />
    </Suspense>
  );
}
