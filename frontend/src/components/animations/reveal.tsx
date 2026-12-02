"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

/**
 * Subtle entrance on scroll: 12px rise + fade, once. The rendered markup is
 * identical on server and client; reduced-motion users get the fade without
 * movement via <MotionProvider> (MotionConfig reducedMotion="user").
 */
export function Reveal({
  children,
  delay = 0,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li" | "section" | "article";
}) {
  const Component = motion[as];
  return (
    <Component
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </Component>
  );
}
