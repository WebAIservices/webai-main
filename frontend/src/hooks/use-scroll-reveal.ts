"use client";

import { useEffect, useState, type RefObject } from "react";
import { useInView } from "motion/react";

/**
 * Progressive-enhancement scroll reveal.
 *
 * The server HTML and the first client render are fully visible (no
 * `opacity: 0` in the markup), so content is readable without JavaScript and
 * hydration matches. After mount, content that is still below the fold is
 * hidden instantly (the visitor cannot see that happen) and revealed when it
 * scrolls into view. Content already on screen at mount stays put.
 *
 * `hidden` is true only while revealed content should be hidden.
 */
export function useScrollReveal(ref: RefObject<Element | null>, amount = 0.3) {
  const [armed, setArmed] = useState(false);
  const seen = useInView(ref, { amount, once: true });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { top } = el.getBoundingClientRect();
    // Only below-the-fold content is armed; anything already visible keeps its server rendering.
    if (top >= window.innerHeight) setArmed(true);
  }, [ref]);

  return { hidden: armed && !seen, animate: armed };
}
