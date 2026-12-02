import { Resend } from "resend";
import { features } from "@agency/shared/config/features";

export type DeliveryStatus = "sent" | "failed" | "skipped";

let client: Resend | null = null;
function resend(): Resend {
  if (!client) client = new Resend(process.env.RESEND_API_KEY);
  return client;
}

/**
 * Sends one transactional email. Never throws: the caller records the
 * returned status, so a delivery failure can never undo a saved enquiry.
 */
export async function sendEmail(input: {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
  idempotencyKey?: string;
}): Promise<{ status: DeliveryStatus; error?: string }> {
  if (!features.email) return { status: "skipped", error: "Email delivery is not configured." };
  try {
    const { error } = await resend().emails.send(
      {
        from: process.env.EMAIL_FROM!,
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: input.text,
        ...(input.replyTo ? { replyTo: input.replyTo } : {}),
      },
      input.idempotencyKey ? { idempotencyKey: input.idempotencyKey } : undefined,
    );
    if (error) {
      console.error("[email] provider rejected message", error.name, error.message);
      return { status: "failed", error: `${error.name}: ${error.message}`.slice(0, 500) };
    }
    return { status: "sent" };
  } catch (error) {
    console.error("[email] send threw", error);
    return { status: "failed", error: error instanceof Error ? error.message.slice(0, 500) : "Unknown email error" };
  }
}

/** Where internal notifications go: SALES_NOTIFICATION_EMAILS (comma separated). */
export function salesRecipients(): string[] {
  return (process.env.SALES_NOTIFICATION_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}
