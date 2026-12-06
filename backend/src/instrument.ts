import type { ErrorEvent } from "@sentry/node";
import { reportEnvironment } from "@/lib/env-check";

/**
 * Error monitoring for the API. Optional: off unless SENTRY_DSN (or
 * NEXT_PUBLIC_SENTRY_DSN) is set, and a failure to start it never stops the
 * server. Loaded by both entry points: src/server.ts (separate API process)
 * and src/app.ts (imported by frontend/production-server.mjs).
 *
 * The SDK is imported only when a DSN is set: loading it costs seconds of
 * startup time, which a deployment without Sentry should not pay.
 *
 * Privacy: no default PII, no request bodies, cookies or auth headers, and
 * query strings are dropped. Only the error, stack and route reach Sentry.
 */

reportEnvironment();

const SENSITIVE_HEADER = /^(authorization|cookie|set-cookie|x-internal-key|x-forwarded-for|x-real-ip|x-webai-client-ip|cf-connecting-ip)$/i;

export function scrubEvent(event: ErrorEvent): ErrorEvent {
  if (event.request) {
    delete event.request.data;
    delete event.request.cookies;
    delete event.request.query_string;
    if (event.request.url) event.request.url = event.request.url.split("?", 1)[0];
    if (event.request.headers) {
      for (const name of Object.keys(event.request.headers)) {
        if (SENSITIVE_HEADER.test(name)) delete event.request.headers[name];
      }
    }
  }
  if (event.user) event.user = event.user.id ? { id: event.user.id } : undefined;
  return event;
}

function sampleRate(): number {
  const rate = Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? 0.1);
  return Number.isFinite(rate) && rate >= 0 && rate <= 1 ? rate : 0;
}

type SentryModule = typeof import("@sentry/node");
let sentry: SentryModule | null = null;

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN?.trim();
if (dsn) {
  try {
    const Sentry: SentryModule = await import("@sentry/node");
    if (!Sentry.isInitialized()) Sentry.init({
      dsn,
      environment: process.env.NODE_ENV ?? "development",
      tracesSampleRate: sampleRate(),
      // Collect no user info, cookies, bodies or query strings; only safe request headers.
      dataCollection: {
        userInfo: false,
        cookies: false,
        httpBodies: [],
        urlQueryParams: false,
        httpHeaders: { request: { allow: ["user-agent", "content-type", "accept"] }, response: false },
      },
      beforeSend: scrubEvent,
    });
    sentry = Sentry;
  } catch (error) {
    console.error("[sentry] could not start; continuing without error monitoring", error instanceof Error ? error.message : error);
  }
}

/** Reports an unexpected server error. No-op when Sentry is off. */
export function captureServerError(error: unknown) {
  sentry?.captureException(error);
}
