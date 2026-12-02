"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "consent.analytics.v1";
const CHANGE_EVENT = "consent:change";
type Choice = "granted" | "denied" | "unset";

/** Consent lives in localStorage; useSyncExternalStore keeps SSR and client consistent. */
function readChoice(): Choice {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : "unset";
  } catch {
    return "unset";
  }
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

/** Lets a "Cookie settings" link reopen the banner. */
export function resetConsent() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/**
 * Privacy-aware analytics: Google Analytics loads only after explicit
 * consent. Nothing renders when no measurement ID is configured.
 */
export function ConsentAnalytics({ gaId }: { gaId?: string }) {
  // Server snapshot "pending" renders nothing until the browser's choice is known.
  const choice = useSyncExternalStore<Choice | "pending">(subscribe, readChoice, () => "pending");

  if (!gaId || choice === "pending") return null;

  const decide = (value: "granted" | "denied") => {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* storage unavailable: the banner will show again next visit */
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };

  return (
    <>
      {choice === "granted" && <GoogleAnalytics gaId={gaId} />}
      {choice === "unset" && (
        <div
          role="dialog"
          aria-live="polite"
          aria-label="Cookie preferences"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-xl rounded-xl border border-border bg-background p-5 shadow-[0_20px_50px_-20px_rgb(11_17_32/0.35)] sm:inset-x-auto sm:right-6 sm:bottom-6"
        >
          <p className="font-heading text-[1rem] font-medium">Analytics cookies</p>
          <p className="mt-2 text-[0.875rem] leading-relaxed text-muted-foreground">
            We would like to use Google Analytics to understand which pages are useful. It only runs if you allow it.{" "}
            <Link href="/legal/cookie-policy" className="link-underline text-foreground">
              Cookie policy
            </Link>
          </p>
          <div className="mt-4 flex gap-2">
            <Button size="md" onClick={() => decide("granted")}>
              Allow analytics
            </Button>
            <Button size="md" variant="outline" onClick={() => decide("denied")}>
              Decline
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
