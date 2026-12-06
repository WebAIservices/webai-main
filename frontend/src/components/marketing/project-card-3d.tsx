"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { externalLinkProps } from "@/lib/project-url";

type Accent = "blue" | "violet" | "teal" | "amber";

const ACCENT: Record<Accent, { glow: string; solid: string }> = {
  blue: { glow: "rgb(37 99 235 / 0.35)", solid: "#2563eb" },
  violet: { glow: "rgb(124 58 237 / 0.35)", solid: "#7c3aed" },
  teal: { glow: "rgb(13 148 136 / 0.35)", solid: "#0d9488" },
  amber: { glow: "rgb(217 119 6 / 0.35)", solid: "#d97706" },
};

const EASE = [0.22, 1, 0.36, 1] as const;

export interface ProjectCard3DProps {
  href: string;
  titleId: string;
  title: string;
  tagline: string;
  meta: string;
  live: boolean;
  accent: Accent;
  index: number;
  image?: { src: string; alt: string };
  /** Rendered instead of a screenshot when the project has none. */
  fallback?: ReactNode;
  badge: ReactNode;
  sizes: string;
}

/**
 * Portfolio card with a pointer-driven 3D tilt. On hover the screenshot lifts
 * out of the card in real depth, with the badge and arrow floating above it.
 */
export function ProjectCard3D({
  href,
  titleId,
  title,
  tagline,
  meta,
  live,
  accent,
  index,
  image,
  fallback,
  badge,
  sizes,
}: ProjectCard3DProps) {
  const ref = useRef<HTMLLIElement>(null);
  const reveal = useScrollReveal(ref, 0.2);
  const reduceMotion = Boolean(useReducedMotion());
  // Visible in the server HTML; hidden only after hydration while still below the fold.
  const hidden = reveal.hidden && !reduceMotion;
  const [hover, setHover] = useState(false);
  const a = ACCENT[accent];

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const gx = useMotionValue(50);
  const gy = useMotionValue(30);
  const sx = useSpring(mx, { stiffness: 160, damping: 16, mass: 0.5 });
  const sy = useSpring(my, { stiffness: 160, damping: 16, mass: 0.5 });
  const rotateY = useTransform(sx, (v) => v * 16);
  const rotateX = useTransform(sy, (v) => v * -12);
  const glare = useMotionTemplate`radial-gradient(380px circle at ${gx}% ${gy}%, rgb(255 255 255 / 0.55), transparent 60%)`;

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    mx.set(px - 0.5);
    my.set(py - 0.5);
    gx.set(px * 100);
    gy.set(py * 100);
  };
  const onLeave = () => {
    setHover(false);
    mx.set(0);
    my.set(0);
  };

  const lifted = hover && !reduceMotion;
  const depth = (z: number) => ({ z: lifted ? z : 0 });

  return (
    <motion.li
      ref={ref}
      // CSS entrance for cards already on screen at load: runs without JavaScript and ends fully visible.
      // Cards below the fold are revealed by Motion when they scroll into view.
      className="relative min-w-0 [perspective:1200px] duration-700 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-12 motion-safe:fill-mode-backwards"
      style={{ zIndex: hover ? 20 : 1, animationDelay: `${(index % 3) * 120}ms` }}
      initial={false}
      animate={hidden ? { opacity: 0, y: 60, rotateX: 18 } : { opacity: 1, y: 0, rotateX: 0 }}
      transition={hidden || !reveal.animate || reduceMotion ? { duration: 0 } : { duration: 0.9, delay: (index % 3) * 0.12, ease: EASE }}
    >
      <motion.div
        onPointerEnter={(e) => e.pointerType !== "touch" && setHover(true)}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={reduceMotion ? undefined : { rotateX, rotateY }}
        className="relative h-full [transform-style:preserve-3d]"
      >
        <Link
          href={href}
          {...externalLinkProps(href)}
          aria-labelledby={titleId}
          className="relative flex h-full flex-col rounded-[1.4rem] p-3 [transform-style:preserve-3d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
        >
          {/* Base plate */}
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 rounded-[1.4rem] border bg-card transition-colors duration-500"
            style={{ borderColor: hover ? a.glow : "var(--border)" }}
            animate={{
              boxShadow: lifted
                ? `0 50px 80px -40px ${a.glow}, 0 30px 50px -30px rgb(15 23 42 / 0.25)`
                : "0 1px 2px rgb(15 23 42 / 0.04)",
            }}
            transition={{ duration: 0.5 }}
          />

          {/* Screenshot — pops out of the card */}
          <motion.div
            className="relative [transform-style:preserve-3d]"
            animate={{ ...depth(80), y: lifted ? -14 : 0, scale: lifted ? 1.05 : 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 18 }}
          >
            <motion.div
              className="overflow-hidden rounded-xl border border-border bg-paper-soft"
              animate={{
                boxShadow: lifted
                  ? "0 40px 60px -24px rgb(15 23 42 / 0.45)"
                  : "0 0 0 0 rgb(15 23 42 / 0)",
              }}
              transition={{ duration: 0.4 }}
            >
              <div className="flex items-center gap-1.5 border-b border-border bg-background px-3 py-2" aria-hidden="true">
                <span className="size-2 rounded-full bg-rose-300" />
                <span className="size-2 rounded-full bg-amber-300" />
                <span className="size-2 rounded-full bg-emerald-300" />
              </div>
              {image ? (
                <div className="relative aspect-[16/10] overflow-hidden">
                  <motion.div
                    className="absolute inset-0"
                    animate={{ scale: lifted ? 1.08 : 1 }}
                    transition={{ duration: 1.2, ease: EASE }}
                  >
                    <Image
                      src={image.src}
                      alt={image.alt}
                      fill
                      sizes={sizes}
                      fetchPriority={index === 0 ? "high" : undefined}
                      loading={index === 0 ? "eager" : undefined}
                      className="object-cover object-top"
                    />
                  </motion.div>
                </div>
              ) : (
                fallback
              )}
            </motion.div>

            {/* Floating live chip */}
            {live && (
              <motion.span
                aria-hidden="true"
                className="absolute -top-3 -right-3 flex items-center gap-1.5 rounded-full border border-white/80 bg-white/90 px-2.5 py-1 text-[11px] font-medium text-emerald-700 shadow-[0_12px_24px_-10px_rgb(15_23_42/0.35)] backdrop-blur"
                initial={false}
                animate={{ opacity: lifted ? 1 : 0, scale: lifted ? 1 : 0.6, ...depth(50) }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <span className="relative flex size-1.5">
                  <span className={`absolute inline-flex size-full rounded-full bg-emerald-400 ${lifted ? "animate-ping" : ""}`} />
                  <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                </span>
                Live
              </motion.span>
            )}
          </motion.div>

          {/* Text */}
          <motion.div
            className="relative flex flex-1 flex-col px-2 pt-4 pb-2"
            animate={depth(36)}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
          >
            {badge}
            <div className="mt-2 flex items-start justify-between gap-3">
              <h2
                id={titleId}
                className="type-h4 font-semibold text-pretty transition-colors duration-300"
                style={{ color: hover ? a.solid : undefined }}
              >
                {title}
              </h2>
              <motion.span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-full border border-border text-muted-foreground"
                animate={{
                  backgroundColor: lifted ? a.solid : "rgb(255 255 255 / 0)",
                  color: lifted ? "#ffffff" : "var(--muted-foreground)",
                  rotate: lifted ? 45 : 0,
                  ...depth(30),
                }}
                transition={{ type: "spring", stiffness: 260, damping: 18 }}
              >
                <ArrowUpRight className="size-4" />
              </motion.span>
            </div>
            <p className="mt-1.5 mb-3 text-sm leading-relaxed text-muted-foreground">{tagline}</p>
            {meta && <p className="type-meta mt-auto text-muted-foreground">{meta}</p>}
          </motion.div>

          {/* Glare */}
          {!reduceMotion && (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[1.4rem] mix-blend-soft-light"
              style={{ background: glare }}
              animate={{ opacity: hover ? 1 : 0 }}
              transition={{ duration: 0.3 }}
            />
          )}
        </Link>
      </motion.div>
    </motion.li>
  );
}
