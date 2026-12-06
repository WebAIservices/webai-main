"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { ArrowLink, Eyebrow } from "@/components/marketing/primitives";
import { usePageVisible } from "@/hooks/use-page-visible";
import { externalLinkProps } from "@/lib/project-url";
import { projectCategories } from "@agency/shared/content/taxonomy";
import { cn } from "@/lib/utils";

export interface ShowcaseProject {
  slug: string;
  title: string;
  tagline: string;
  category?: string;
  stack: string[];
  accent: "blue" | "violet" | "teal" | "amber";
  /** Where clicking the project goes (usually the live site). */
  href: string;
  image: { src: string; alt: string };
}

const GLOW: Record<ShowcaseProject["accent"], string> = {
  blue: "rgb(96 165 250 / 0.28)",
  violet: "rgb(167 139 250 / 0.28)",
  teal: "rgb(45 212 191 / 0.26)",
  amber: "rgb(251 191 36 / 0.26)",
};

const AUTOPLAY_MS = 2400;
const EASE = [0.22, 1, 0.36, 1] as const;
const ITEM = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } },
};

function categoryTitle(slug?: string) {
  return projectCategories.find((c) => c.slug === slug)?.title ?? "Website";
}

export function PortfolioShowcase({ projects }: { projects: ShowcaseProject[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.15 });
  const pageVisible = usePageVisible();
  const reduceMotion = Boolean(useReducedMotion());
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState(1);
  /** The entry wipe plays only after the first slide change, never over the server-rendered slide. */
  const [changed, setChanged] = useState(false);
  /** The visitor's explicit choice from the play/pause button; null until they press it. */
  const [userPlaying, setUserPlaying] = useState<boolean | null>(null);
  /** Temporary pause while a keyboard user is inside the carousel. */
  const [focusPaused, setFocusPaused] = useState(false);
  const dragStart = useRef<number | null>(null);
  const dragged = useRef(false);
  const n = projects.length;

  const go = useCallback(
    (step: number) => {
      setChanged(true);
      setDir(step);
      setActive((a) => (a + step + n) % n);
    },
    [n],
  );
  const select = (i: number) => {
    setChanged(true);
    setDir(i > active ? 1 : -1);
    setActive(i);
  };

  // Pointer parallax for the whole stage
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 80, damping: 18 });
  const sy = useSpring(my, { stiffness: 80, damping: 18 });
  const stageRotY = useTransform(sx, (v) => v * 8);
  const stageRotX = useTransform(sy, (v) => v * -5);

  // Autoplay is on by default, off by default for reduced motion; the button overrides either.
  const playing = n > 1 && (userPlaying ?? !reduceMotion);
  // Stops while off-screen, while the tab is hidden, and while a keyboard user is inside.
  const running = playing && !focusPaused && inView && pageVisible;
  const paused = !running;

  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => go(1), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [active, running, go]);

  if (n === 0) return null;
  const current = projects[active];

  const onPointerDown = (e: PointerEvent) => {
    dragStart.current = e.clientX;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (dragStart.current === null) return;
    const dx = e.clientX - dragStart.current;
    dragStart.current = null;
    dragged.current = Math.abs(dx) > 50;
    if (dragged.current) go(dx < 0 ? 1 : -1);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else return;
    e.preventDefault();
  };

  return (
    <section
      ref={rootRef}
      id="work"
      aria-labelledby="home-work-title"
      aria-roledescription="carousel"
      className="relative isolate overflow-hidden py-16 sm:py-20 lg:py-24"
      onKeyDown={onKeyDown}
      // Pause only while a keyboard user is inside the carousel; mouse hover and clicks keep it moving.
      onFocusCapture={(e) => {
        if (e.target instanceof HTMLElement && e.target.matches(":focus-visible")) setFocusPaused(true);
      }}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusPaused(false);
      }}
    >
      {/* Soft glow tinted by the active project */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <motion.div
          className="absolute top-[22%] left-1/2 h-[70%] w-[85%] -translate-x-1/2 rounded-full blur-[110px]"
          initial={false}
          animate={{ backgroundColor: GLOW[current.accent] }}
          transition={{ duration: 1.2 }}
        />
        <div className="absolute top-[30%] left-[12%] size-72 rounded-full bg-amber-200/30 blur-[100px]" />
      </div>

      {/* Header */}
      <div className="container-page text-center">
        <Eyebrow className="justify-center">Portfolio</Eyebrow>
        <h2 id="home-work-title" className="type-h2 mx-auto mt-3 max-w-[22ch] text-balance">
          Live websites <span className="text-muted-foreground">from our portfolio.</span>
        </h2>
      </div>

      {/* 3D stage */}
      <div
        className="relative mt-10 touch-pan-y select-none sm:mt-14 [perspective:2000px]"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerMove={(e) => {
          if (reduceMotion || e.pointerType === "touch") return;
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width - 0.5);
          my.set((e.clientY - r.top) / r.height - 0.5);
        }}
        onPointerLeave={() => {
          mx.set(0);
          my.set(0);
        }}
        onPointerCancel={() => (dragStart.current = null)}
        onClickCapture={(e) => {
          if (dragged.current) {
            e.preventDefault();
            e.stopPropagation();
            dragged.current = false;
          }
        }}
      >
        <motion.div
          className="relative mx-auto aspect-[16/10] w-[min(80vw,880px)] [transform-style:preserve-3d]"
          style={reduceMotion ? undefined : { rotateY: stageRotY, rotateX: stageRotX }}
          animate={reduceMotion ? undefined : inView && pageVisible ? { y: [0, -8, 0] } : { y: 0 }}
          transition={inView && pageVisible ? { duration: 6, repeat: Infinity, ease: "easeInOut" } : { duration: 0.4 }}
        >
          {projects.map((project, i) => {
            let d = (((i - active) % n) + n) % n;
            if (d > n / 2) d -= n;
            const ad = Math.abs(d);
            const sign = Math.sign(d);
            const visible = ad <= 2;
            const isActive = d === 0;

            return (
              <motion.div
                key={project.slug}
                className="absolute inset-0"
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${n}: ${project.title}`}
                aria-hidden={isActive ? undefined : true}
                style={{ zIndex: 20 - ad, pointerEvents: visible ? "auto" : "none" }}
                initial={false}
                animate={{
                  x: isActive ? "0%" : `${sign * (58 + (ad - 1) * 30)}%`,
                  z: -ad * 220,
                  rotateY: -sign * Math.min(ad, 2) * 24,
                  scale: isActive ? [0.94, 1.015, 1] : 1 - ad * 0.06,
                  opacity: visible ? (isActive ? 1 : ad === 1 ? 0.75 : 0.35) : 0,
                  filter: isActive ? "blur(0px)" : `blur(${ad * 2}px)`,
                }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : {
                        type: "spring",
                        stiffness: 150,
                        damping: 22,
                        mass: 0.9,
                        scale: isActive ? { duration: 0.75, times: [0, 0.6, 1], ease: EASE } : { duration: 0.5 },
                        opacity: { duration: visible ? 0.5 : 0.15 },
                        filter: { duration: 0.5 },
                      }
                }
              >
                <SlideCard
                  project={project}
                  isActive={isActive}
                  priority={i === 0}
                  near={ad <= 1}
                  reduceMotion={reduceMotion}
                  playEntry={changed}
                  dir={dir}
                  activeKey={active}
                  onSelect={() => select(i)}
                />
              </motion.div>
            );
          })}

          {/* Floating overlays on the active slide (Wix-style) */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={`tag-${current.slug}`}
              className="absolute -top-3 left-5 z-40 rounded-md bg-brand px-2 py-1 text-[11px] font-medium text-white shadow-lg sm:-top-4 sm:left-8 sm:text-xs"
              initial={{ opacity: 0, y: 14, scale: 0.6, rotate: -8 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, y: -8, scale: 0.9, transition: { duration: 0.15 } }}
              transition={{ type: "spring", stiffness: 420, damping: 18, delay: 0.2 }}
            >
              {categoryTitle(current.category)}
            </motion.span>
          </AnimatePresence>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`panel-${current.slug}`}
              className="absolute top-[18%] -right-10 z-40 hidden w-64 rounded-2xl border border-white/70 bg-white/80 p-4 shadow-[0_30px_60px_-24px_rgb(15_23_42/0.35)] backdrop-blur-xl lg:block xl:-right-20"
              initial="hidden"
              animate="show"
              exit="exit"
              variants={{
                hidden: { opacity: 0, x: 40 * dir, rotateY: -12 * dir, scale: 0.94 },
                show: {
                  opacity: 1,
                  x: 0,
                  rotateY: 0,
                  scale: 1,
                  transition: { type: "spring", stiffness: 260, damping: 24, delay: 0.15, staggerChildren: 0.06, delayChildren: 0.25 },
                },
                exit: { opacity: 0, x: -20 * dir, scale: 0.97, transition: { duration: 0.18 } },
              }}
            >
              <motion.div variants={ITEM} className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full rounded-full bg-emerald-400 opacity-70 motion-safe:animate-ping" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                </span>
                Live website
              </motion.div>
              <motion.p variants={ITEM} className="mt-2 font-heading text-lg leading-tight font-semibold text-foreground">
                {current.title}
              </motion.p>
              <motion.p variants={ITEM} className="mt-1 text-[13px] leading-snug text-muted-foreground">
                {current.tagline}
              </motion.p>
              {current.stack.length > 0 && (
                <motion.div variants={ITEM} className="mt-3 flex flex-wrap gap-1">
                  {current.stack.slice(0, 3).map((s) => (
                    <span key={s} className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                      {s}
                    </span>
                  ))}
                </motion.div>
              )}
              <motion.a
                variants={ITEM}
                href={current.href}
                {...externalLinkProps(current.href)}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-foreground px-3 py-2 text-[13px] font-medium text-background transition-opacity hover:opacity-90"
              >
                Visit website <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </motion.a>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* Edge fades */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-30 w-[12vw] bg-gradient-to-r from-background to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-30 w-[12vw] bg-gradient-to-l from-background to-transparent" />
      </div>

      {/* Caption + controls */}
      <div className="container-page mt-10 flex flex-col items-center gap-5 sm:mt-12">
        {/* Announced only when the visitor changes slide themselves, never on every autoplay tick. */}
        <p className="sr-only" aria-live={running ? "off" : "polite"} aria-atomic="true">
          {`Project ${active + 1} of ${n}: ${current.title}`}
        </p>
        <div className="min-h-[3.25rem] text-center lg:hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.slug}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            >
              <a href={current.href} {...externalLinkProps(current.href)} className="font-heading text-lg font-semibold hover:text-brand">
                {current.title}
              </a>
              <p className="text-sm text-muted-foreground">{current.tagline}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous project"
            className="grid size-10 place-items-center rounded-full border border-border bg-background transition-colors hover:border-foreground/30"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-1.5" role="group" aria-label="Choose a project">
            {projects.map((p, i) => (
              <button
                key={p.slug}
                type="button"
                aria-current={i === active ? "true" : undefined}
                aria-label={`Show ${p.title}`}
                onClick={() => select(i)}
                className={cn(
                  "relative h-1.5 overflow-hidden rounded-full bg-slate-200 transition-all duration-500",
                  i === active ? "w-10" : "w-4 hover:bg-slate-300",
                )}
              >
                {i === active && (
                  <motion.span
                    key={`fill-${active}-${paused}`}
                    className="absolute inset-0 origin-left rounded-full bg-brand"
                    initial={{ scaleX: paused ? 1 : 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: paused ? 0 : AUTOPLAY_MS / 1000, ease: "linear" }}
                  />
                )}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next project"
            className="grid size-10 place-items-center rounded-full border border-border bg-background transition-colors hover:border-foreground/30"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setUserPlaying(!playing)}
            aria-label={playing ? "Pause slideshow" : "Play slideshow"}
            aria-pressed={!playing}
            disabled={n < 2}
            className="grid size-10 place-items-center rounded-full border border-border bg-background transition-colors hover:border-foreground/30 disabled:opacity-40"
          >
            {playing ? <Pause className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
          </button>
        </div>

        <ArrowLink href="/portfolio">View all work</ArrowLink>
      </div>
    </section>
  );
}

function SlideCard({
  project,
  isActive,
  priority,
  near,
  reduceMotion,
  playEntry,
  dir,
  activeKey,
  onSelect,
}: {
  project: ShowcaseProject;
  isActive: boolean;
  priority: boolean;
  /** The active slide and its neighbours load eagerly; the rest wait until needed. */
  near: boolean;
  reduceMotion: boolean;
  /** False for the server-rendered first slide, so nothing covers it before hydration. */
  playEntry: boolean;
  dir: number;
  activeKey: number;
  onSelect: () => void;
}) {
  const frame = (
    <div
      style={isActive ? { WebkitBoxReflect: "below 14px linear-gradient(transparent 78%, rgb(255 255 255 / 0.22))" } : undefined}
      className={cn(
        "flex size-full flex-col overflow-hidden rounded-2xl border bg-white transition-shadow duration-700",
        isActive
          ? "border-slate-200 shadow-[0_60px_120px_-50px_rgb(15_23_42/0.45),0_30px_60px_-40px_rgb(15_23_42/0.3)]"
          : "border-slate-200/70 shadow-[0_30px_60px_-40px_rgb(15_23_42/0.3)]",
      )}
    >
      <div className="flex shrink-0 items-center gap-2 border-b border-slate-100 bg-white px-3 py-2 sm:px-4">
        <div className="flex gap-1.5">
          <span className="size-2 rounded-full bg-rose-300 sm:size-2.5" />
          <span className="size-2 rounded-full bg-amber-300 sm:size-2.5" />
          <span className="size-2 rounded-full bg-emerald-300 sm:size-2.5" />
        </div>
        <span className="mx-auto truncate rounded-md bg-slate-50 px-3 py-0.5 font-mono text-[10px] text-slate-400 sm:text-[11px]">
          {project.href.replace(/^https?:\/\//, "").replace(/\/$/, "")}
        </span>
        <ArrowUpRight
          className={cn("size-3.5 text-slate-400 transition-opacity", isActive ? "opacity-100" : "opacity-0")}
          aria-hidden="true"
        />
      </div>
      <div className="relative flex-1 overflow-hidden bg-slate-50">
        <motion.div
          className="absolute inset-0"
          initial={false}
          animate={isActive && !reduceMotion ? { scale: 1.06 } : { scale: 1 }}
          transition={{ duration: isActive ? 6 : 0.6, ease: "easeOut" }}
        >
          <Image
            src={project.image.src}
            alt={project.image.alt}
            fill
            priority={priority}
            loading={priority ? undefined : near ? "eager" : "lazy"}
            draggable={false}
            sizes="(min-width: 1100px) 880px, 80vw"
            className="object-cover object-top"
          />
        </motion.div>

        {/* Directional curtain wipe + light sheen when a slide becomes active */}
        {isActive && !reduceMotion && playEntry && (
          <>
            <motion.div
              key={`wipe-${activeKey}`}
              aria-hidden="true"
              className="absolute inset-0 z-10 bg-gradient-to-r from-brand via-violet to-sky-400"
              initial={{ x: "0%" }}
              animate={{ x: dir > 0 ? "-101%" : "101%" }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.76, 0, 0.24, 1] }}
            />
            <motion.div
              key={`sheen-${activeKey}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 z-20 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/60 to-transparent"
              initial={{ left: "-40%", opacity: 0 }}
              animate={{ left: "130%", opacity: [0, 1, 0] }}
              transition={{ duration: 1.1, delay: 0.55, ease: "easeInOut" }}
            />
          </>
        )}
      </div>
    </div>
  );

  if (isActive) {
    return (
      <a
        href={project.href}
        {...externalLinkProps(project.href)}
        aria-label={`Visit ${project.title}`}
        draggable={false}
        className="block size-full"
      >
        {frame}
      </a>
    );
  }
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`Show ${project.title}`}
      tabIndex={-1}
      className="block size-full cursor-pointer text-left"
    >
      {frame}
    </button>
  );
}
