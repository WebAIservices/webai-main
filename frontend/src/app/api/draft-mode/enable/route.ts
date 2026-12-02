import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { NextResponse, type NextRequest } from "next/server";
import { sanityClient } from "@/lib/sanity/client";
import { isSanityConfigured } from "@/sanity/env";

const token = process.env.SANITY_API_READ_TOKEN;

const handler =
  isSanityConfigured && token
    ? defineEnableDraftMode({ client: sanityClient.withConfig({ token }) }).GET
    : null;

export async function GET(request: NextRequest) {
  if (!handler) {
    return NextResponse.json(
      { ok: false, error: { code: "not_configured", message: "Draft mode requires Sanity and SANITY_API_READ_TOKEN." } },
      { status: 501 },
    );
  }
  return handler(request);
}
