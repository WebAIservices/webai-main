import { runAfterResponse as after } from "@/lib/background";
import { features } from "@agency/shared/config/features";
import { appendDevRecord, readDevRecords, writeDevRecords } from "@/lib/dev-store";
import { clientConfirmationEmail, internalNotificationEmail, type EnquiryEmailData } from "@/lib/email/templates";
import { salesRecipients, sendEmail, type DeliveryStatus } from "@/lib/email/send";
import { getAdminClient } from "@/lib/supabase/admin";
import { demoGateway } from "@/features/crm/gateway";
import type { Json, LeadRow } from "@agency/shared/types/database";

export class StorageUnavailableError extends Error {
  constructor() {
    super("Enquiry storage is not configured.");
  }
}

export interface EnquiryPayload {
  type: "quote" | "contact";
  full_name: string;
  email: string;
  company?: string;
  phone?: string;
  country?: string;
  website_url?: string;
  services?: string[];
  budget?: string;
  timeline?: string;
  message: string;
  preferred_contact?: string;
  inquiry_category?: string;
  privacy_accepted?: boolean;
  source_page?: string;
  utm?: Record<string, string>;
  ip_hash?: string;
  user_agent?: string;
}

export interface SavedEnquiry {
  enquiryId: string;
  leadId: string | null;
  mode: "database" | "development";
}

// The local JSON store uses read-modify-write. Keep enquiry saves and delivery updates in order.
let pendingDevWrite: Promise<unknown> = Promise.resolve();

function writeDevEnquiry<T>(write: () => Promise<T>): Promise<T> {
  const result = pendingDevWrite.then(write);
  pendingDevWrite = result.catch(() => {});
  return result;
}

/**
 * Persist first. Emails are sent afterwards (after the response) and their
 * outcome is written back to the enquiry, so a delivery failure can never
 * lose an enquiry that was already saved.
 */
export async function submitEnquiry(payload: EnquiryPayload, email: EnquiryEmailData): Promise<SavedEnquiry> {
  let saved: SavedEnquiry;

  if (features.supabaseAdmin) {
    const admin = getAdminClient();
    const { data, error } = await admin.rpc("create_enquiry_with_lead", { payload: payload as unknown as Json });
    if (error || !data) {
      console.error("[enquiries] create_enquiry_with_lead failed", error?.message);
      throw new Error("Could not save the enquiry.");
    }
    saved = { enquiryId: data.enquiry_id, leadId: data.lead_id, mode: "database" };
  } else if (features.devFallbacks) {
    saved = await writeDevEnquiry(async () => {
      // Mirror create_enquiry_with_lead: reuse a lead with the same email or create one.
      const leads = demoGateway<LeadRow>("leads");
      const email = payload.email.toLowerCase();
      const existing = (await leads.list({ where: { email } }))[0];
      const lead =
        existing ??
        (await leads.insert({
          full_name: payload.full_name,
          email,
          company: payload.company || null,
          phone: payload.phone || null,
          country: payload.country || null,
          website_url: payload.website_url || null,
          source: "website",
          status: "new",
          currency: "USD",
          tags: ["inbound"],
        }));
      const record = await appendDevRecord("enquiries", {
        ...payload,
        phone: payload.phone || null,
        company: payload.company || null,
        services: payload.services ?? [],
        lead_id: lead.id,
        privacy_accepted_at: payload.privacy_accepted ? new Date().toISOString() : null,
        confirmation_email_status: "pending",
        notification_email_status: "pending",
      });
      return { enquiryId: record.id, leadId: lead.id, mode: "development" };
    });
  } else {
    throw new StorageUnavailableError();
  }

  after(async () => {
    await deliverEnquiryEmails(saved, { ...email, enquiryId: saved.enquiryId });
  });

  return saved;
}

async function deliverEnquiryEmails(saved: SavedEnquiry, data: EnquiryEmailData) {
  const confirmation = clientConfirmationEmail(data);
  const notification = internalNotificationEmail(data);
  const recipients = salesRecipients();

  const [clientResult, internalResult] = await Promise.all([
    sendEmail({ to: data.email, ...confirmation, idempotencyKey: `enquiry-confirm-${saved.enquiryId}` }),
    recipients.length > 0
      ? sendEmail({ to: recipients, ...notification, replyTo: data.email, idempotencyKey: `enquiry-notify-${saved.enquiryId}` })
      : Promise.resolve({ status: "skipped" as DeliveryStatus, error: "SALES_NOTIFICATION_EMAILS is not set." }),
  ]);

  const update = {
    confirmation_email_status: clientResult.status,
    notification_email_status: internalResult.status,
    email_error: [clientResult.error, internalResult.error].filter(Boolean).join(" | ") || null,
  };

  try {
    if (saved.mode === "database") {
      const { error } = await getAdminClient().from("enquiries").update(update).eq("id", saved.enquiryId);
      if (error) console.error("[enquiries] could not record email status", error.message);
    } else {
      await writeDevEnquiry(async () => {
        const records = await readDevRecords<Record<string, unknown>>("enquiries");
        await writeDevRecords(
          "enquiries",
          records.map((r) => (r.id === saved.enquiryId ? { ...r, ...update } : r)),
        );
      });
    }
  } catch (error) {
    console.error("[enquiries] email status update failed", error);
  }
}
