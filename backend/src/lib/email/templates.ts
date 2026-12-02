import { absoluteUrl, siteConfig } from "@agency/shared/config/site";

/** Escape every user-supplied value before it is placed in HTML email. */
export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function layout(title: string, body: string): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;background:#f6f7f9;font-family:Inter,Segoe UI,Helvetica,Arial,sans-serif;color:#111827">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f7f9;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e6e8ec;border-radius:14px">
<tr><td style="padding:28px 32px 0;font-size:16px;font-weight:600;letter-spacing:-0.01em">${escapeHtml(siteConfig.name)}</td></tr>
<tr><td style="padding:20px 32px 32px;font-size:15px;line-height:1.6">${body}</td></tr>
<tr><td style="padding:18px 32px;border-top:1px solid #e6e8ec;font-size:12px;color:#6b7280">${escapeHtml(siteConfig.name)} · <a href="${absoluteUrl("/")}" style="color:#6b7280">${escapeHtml(siteConfig.url.replace(/^https?:\/\//, ""))}</a></td></tr>
</table></td></tr></table></body></html>`;
}

function rows(entries: [string, string | undefined | null][]): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:16px 0">${entries
    .filter(([, v]) => v && String(v).trim().length > 0)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #eef0f3;color:#6b7280;width:38%;vertical-align:top;font-size:13px">${escapeHtml(k)}</td><td style="padding:8px 0;border-bottom:1px solid #eef0f3;font-size:14px;white-space:pre-wrap">${escapeHtml(v)}</td></tr>`,
    )
    .join("")}</table>`;
}

export interface EnquiryEmailData {
  kind: "quote" | "contact";
  fullName: string;
  email: string;
  company?: string;
  phone?: string;
  country?: string;
  websiteUrl?: string;
  services?: string[];
  budget?: string;
  timeline?: string;
  preferredContact?: string;
  category?: string;
  message: string;
  enquiryId?: string;
}

export function clientConfirmationEmail(data: EnquiryEmailData) {
  const firstName = data.fullName.split(" ")[0] ?? data.fullName;
  const subject = data.kind === "quote" ? `We received your project enquiry — ${siteConfig.name}` : `Thanks for getting in touch — ${siteConfig.name}`;
  const body = `<p style="margin:0 0 14px">Hi ${escapeHtml(firstName)},</p>
<p style="margin:0 0 14px">Thank you for contacting ${escapeHtml(siteConfig.name)}. A founder will read your ${data.kind === "quote" ? "project details" : "message"} and reply within one business day${
    data.preferredContact ? ` by your preferred method (${escapeHtml(data.preferredContact)})` : ""
  }.</p>
<p style="margin:0 0 6px;color:#6b7280;font-size:13px">For your records:</p>
${rows([
  ["Services", data.services?.join(", ")],
  ["Budget", data.budget],
  ["Timeline", data.timeline],
  ["Topic", data.category],
  ["Message", data.message.length > 600 ? `${data.message.slice(0, 600)}…` : data.message],
])}
<p style="margin:18px 0 0">If anything changes in the meantime, simply reply to this email.</p>`;
  const text = `Hi ${firstName},\n\nThank you for contacting ${siteConfig.name}. A founder will reply within one business day.\n\n${siteConfig.url}`;
  return { subject, html: layout(subject, body), text };
}

export function internalNotificationEmail(data: EnquiryEmailData) {
  const subject = `New ${data.kind === "quote" ? "quote request" : "contact enquiry"}: ${data.fullName}${data.company ? ` (${data.company})` : ""}`;
  const body = `<p style="margin:0 0 8px;font-size:17px;font-weight:600">${escapeHtml(subject)}</p>
${rows([
  ["Name", data.fullName],
  ["Email", data.email],
  ["Company", data.company],
  ["Phone", data.phone],
  ["Country", data.country],
  ["Website", data.websiteUrl],
  ["Services", data.services?.join(", ")],
  ["Budget", data.budget],
  ["Timeline", data.timeline],
  ["Preferred contact", data.preferredContact],
  ["Topic", data.category],
  ["Message", data.message],
])}
<p style="margin:16px 0 0"><a href="${absoluteUrl("/dashboard/enquiries")}" style="display:inline-block;background:#2563eb;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px;font-size:14px">Open in dashboard</a></p>`;
  const text = `${subject}\n\n${data.email}\n\n${data.message}\n\n${absoluteUrl("/dashboard/enquiries")}`;
  return { subject, html: layout(subject, body), text };
}

export function invitationEmailNote(role: string) {
  return `You have been invited to the ${siteConfig.name} team dashboard as ${role}.`;
}
