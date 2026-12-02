import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";

type WebhookPayload = { _type?: string; slug?: string | { current?: string } };

export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return NextResponse.json(
      { ok: false, error: { code: "not_configured", message: "SANITY_REVALIDATE_SECRET is not set." } },
      { status: 501 },
    );
  }

  try {
    const { isValidSignature, body } = await parseBody<WebhookPayload>(request, secret, true);
    if (!isValidSignature) {
      return NextResponse.json({ ok: false, error: { code: "invalid_signature", message: "Invalid signature." } }, { status: 401 });
    }
    if (!body?._type) {
      return NextResponse.json({ ok: false, error: { code: "bad_request", message: "Missing _type." } }, { status: 400 });
    }

    const slug = typeof body.slug === "string" ? body.slug : body.slug?.current;
    const tags = [body._type, ...(slug ? [`${body._type}:${slug}`] : [])];
    for (const tag of tags) revalidateTag(tag, "max");

    return NextResponse.json({ ok: true, data: { revalidated: tags } });
  } catch (error) {
    console.error("[revalidate] webhook failed", error);
    return NextResponse.json({ ok: false, error: { code: "server_error", message: "Revalidation failed." } }, { status: 500 });
  }
}
