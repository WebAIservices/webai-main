/**
 * Browser error monitoring. The Sentry SDK is fetched only when a DSN is
 * configured, so visitors download nothing extra otherwise.
 */
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

let captureTransition: ((href: string, navigationType: string) => void) | undefined;

if (dsn) {
  void import("@sentry/nextjs").then((Sentry) => {
    Sentry.init({
      dsn,
      environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? process.env.NODE_ENV,
      tracesSampleRate: 0.1,
      // Privacy: no user info, cookies, headers, query strings or bodies (forms contain personal data).
      dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false },
    });
    captureTransition = Sentry.captureRouterTransitionStart;
  });
}

export function onRouterTransitionStart(href: string, navigationType: string) {
  captureTransition?.(href, navigationType);
}
