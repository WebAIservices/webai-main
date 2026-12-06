"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Check, Lock } from "lucide-react";
import { ArrowLink, Container, Eyebrow } from "@/components/marketing/primitives";
import { usePageVisible } from "@/hooks/use-page-visible";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Config                                                             */
/* ------------------------------------------------------------------ */

const THEMES = [
  { accent: "#2563eb", soft: "#eef3ff" },
  { accent: "#7c3aed", soft: "#f3eefe" },
  { accent: "#ea580c", soft: "#fff1e8" },
  { accent: "#0d9488", soft: "#e8f8f6" },
] as const;

const HIGHLIGHTS = ["Custom-built", "Weekly demos", "Long-term support"];

// Loop (ms from start of each cycle)
const T_ASSEMBLE = 600;
const T_LIVE = 1700;
const T_THEME_A = 2700;
const T_THEME_B = 3700;
const T_SCATTER = 4800;
const T_CYCLE = 5500;

const EASE = [0.22, 1, 0.36, 1] as const;

// Builder canvas is drawn in a fixed 560 × 380 coordinate space and scaled.
const W = 560;
const H = 380;
const CHROME = 34;

type Piece = {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** offset + rotation while scattered */
  sx: number;
  sy: number;
  sr: number;
};

const PIECES: Piece[] = [
  { id: "nav", label: "Navbar", x: 0, y: 0, w: W, h: 42, sx: -40, sy: -96, sr: -5 },
  { id: "copy", label: "Hero", x: 26, y: 66, w: 262, h: 152, sx: -250, sy: -20, sr: -9 },
  { id: "media", label: "Image", x: 312, y: 60, w: 222, h: 162, sx: 110, sy: -118, sr: 11 },
  { id: "c1", label: "Card", x: 26, y: 240, w: 160, h: 82, sx: -190, sy: 120, sr: 9 },
  { id: "c2", label: "Card", x: 200, y: 240, w: 160, h: 82, sx: -10, sy: 150, sr: -11 },
  { id: "c3", label: "Card", x: 374, y: 240, w: 160, h: 82, sx: 150, sy: 92, sr: 13 },
];

/* ------------------------------------------------------------------ */
/*  Section                                                            */
/* ------------------------------------------------------------------ */

export function StudioBuilder({ name }: { name: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.1 });
  const pageVisible = usePageVisible();
  const revealState = useScrollReveal(rootRef);
  const reduceMotion = Boolean(useReducedMotion());
  // Looping motion runs only while the section is on screen and the tab is visible.
  const animating = inView && pageVisible && !reduceMotion;

  const [cycle, setCycle] = useState(0);
  const [assembledState, setAssembled] = useState(false);
  const [liveState, setLive] = useState(false);
  const [themeIdx, setThemeIdx] = useState(0);

  const assembled = reduceMotion || assembledState;
  const live = reduceMotion || liveState;
  const theme = THEMES[themeIdx];

  useEffect(() => {
    if (!animating) return;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    at(0, () => {
      setAssembled(false);
      setLive(false);
    });
    at(T_ASSEMBLE, () => setAssembled(true));
    at(T_LIVE, () => setLive(true));
    at(T_THEME_A, () => setThemeIdx((i) => (i + 1) % THEMES.length));
    at(T_THEME_B, () => setThemeIdx((i) => (i + 1) % THEMES.length));
    at(T_SCATTER, () => {
      setLive(false);
      setAssembled(false);
    });
    at(T_CYCLE, () => setCycle((c) => c + 1));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [cycle, animating]);

  const vars = { "--accent": theme.accent, "--accent-soft": theme.soft } as CSSProperties;
  // Visible in the server HTML; hidden only after hydration while still below the fold.
  const hideText = revealState.hidden && !reduceMotion;
  const reveal = (delay: number) => ({
    initial: false as const,
    animate: hideText ? { opacity: 0, y: 18, filter: "blur(6px)" } : { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: hideText || !revealState.animate || reduceMotion ? { duration: 0 } : { duration: 0.7, delay, ease: EASE },
  });

  return (
    <div ref={rootRef} style={vars} className="relative isolate">
      {/* ---------- Section-wide atmosphere (tinted by the live theme) ---------- */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -inset-y-24 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(rgb(15_23_42/0.07)_1px,transparent_1px)] bg-[size:22px_22px] [mask-image:radial-gradient(ellipse_70%_75%_at_70%_50%,black,transparent)]" />
        <motion.div
          className="absolute top-[8%] right-[6%] size-[28rem] rounded-full bg-[color-mix(in_oklab,var(--accent)_16%,transparent)] blur-[90px] transition-colors duration-1000"
          animate={animating ? { x: [0, -50, 0], y: [0, 30, 0], scale: [1, 1.12, 1] } : undefined}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-[-10%] left-[30%] size-[22rem] rounded-full bg-[color-mix(in_oklab,var(--accent)_10%,transparent)] blur-[90px] transition-colors duration-1000"
          animate={animating ? { x: [0, 60, 0], y: [0, -30, 0] } : undefined}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
          {/* ---------- Text ---------- */}
          {/* CSS entrance (no JavaScript needed); below-the-fold text is then revealed on scroll by Motion. */}
          <div className="relative z-10 duration-700 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:fill-mode-backwards">
            <motion.div {...reveal(0)}>
              <Eyebrow>The studio</Eyebrow>
            </motion.div>

            <motion.h2
              id="home-studio-title"
              className="type-h2 mt-3 max-w-[20ch] text-balance"
              {...reveal(0.08)}
            >
              {name} is a <span className="whitespace-nowrap">founder-led</span>{" "}
              <span className="relative inline-block whitespace-nowrap text-[color:var(--accent)] transition-colors duration-700">
                software studio.
                <svg
                  aria-hidden="true"
                  viewBox="0 0 300 18"
                  preserveAspectRatio="none"
                  className="absolute -bottom-2 left-0 h-3 w-full"
                >
                  <motion.path
                    d="M3 13 C 70 3, 150 3, 297 10"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="5"
                    strokeLinecap="round"
                    className="opacity-35 transition-[stroke] duration-700"
                    initial={false}
                    animate={{ pathLength: hideText ? 0 : 1 }}
                    transition={hideText || !revealState.animate || reduceMotion ? { duration: 0 } : { duration: 1, delay: 0.6, ease: EASE }}
                  />
                </svg>
              </span>
            </motion.h2>

            <motion.p className="type-lead mt-5 max-w-[40ch] text-muted-foreground" {...reveal(0.16)}>
              We design, build and look after websites, apps and AI systems — and stay with you after launch.
            </motion.p>

            <motion.ul className="mt-6 flex flex-wrap gap-2" {...reveal(0.24)}>
              {HIGHLIGHTS.map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white/80 px-3 py-1 text-sm text-foreground/80 backdrop-blur"
                >
                  <Check
                    aria-hidden="true"
                    className="size-3.5 text-[color:var(--accent)] transition-colors duration-700"
                    strokeWidth={2.5}
                  />
                  {item}
                </li>
              ))}
            </motion.ul>

            <motion.div className="mt-7" {...reveal(0.32)}>
              <ArrowLink href="/about">How we work</ArrowLink>
            </motion.div>
          </div>

          {/* ---------- Builder canvas (no box) ---------- */}
          <div className="relative h-[17rem] sm:h-[25rem] lg:h-[31rem]" aria-hidden="true">
            <div
              className="absolute top-1/2 left-1/2 origin-center -translate-x-1/2 -translate-y-1/2 scale-[0.56] sm:scale-[0.82] lg:scale-100"
              style={{ width: W, height: H }}
            >
              <BuilderCanvas
                assembled={assembled}
                live={live}
                cycle={cycle}
                reduceMotion={reduceMotion}
                animating={animating}
              />
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Canvas                                                             */
/* ------------------------------------------------------------------ */

function BuilderCanvas({
  assembled,
  live,
  cycle,
  reduceMotion,
  animating,
}: {
  assembled: boolean;
  live: boolean;
  cycle: number;
  reduceMotion: boolean;
  /** False while off-screen or the tab is hidden: looping floats stop. */
  animating: boolean;
}) {
  return (
    <div className="relative size-full">
      {/* Browser frame: ghost outline while scattered, solid when assembled */}
      <motion.div
        initial={false}
        animate={{
          opacity: assembled ? 1 : 0.9,
          scale: assembled ? 1 : 0.97,
        }}
        transition={{ duration: 0.6, ease: EASE }}
        className={cn(
          "absolute inset-0 rounded-2xl border transition-[background-color,border-color,box-shadow] duration-700",
          assembled
            ? "border-slate-200 bg-white shadow-[0_50px_100px_-40px_rgb(15_23_42/0.35),0_20px_40px_-30px_rgb(15_23_42/0.2)]"
            : "border-dashed border-slate-300 bg-white/40 shadow-none",
        )}
      >
        <div className="flex items-center gap-3 border-b border-slate-100 px-4" style={{ height: CHROME }}>
          <div className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-rose-300" />
            <span className="size-2.5 rounded-full bg-amber-300" />
            <span className="size-2.5 rounded-full bg-emerald-300" />
          </div>
          <div className="mx-auto flex items-center gap-1.5 rounded-md bg-slate-50 px-3 py-1 font-mono text-[10px] text-slate-400">
            <Lock className="size-2.5 text-emerald-500" />
            yourbrand.com
          </div>
          <span className="w-12" />
        </div>
      </motion.div>

      {/* Pieces live in the browser body's coordinate space */}
      <div className="absolute inset-x-0 bottom-0" style={{ top: CHROME }}>
        {PIECES.map((p, i) => (
          <PieceShell key={p.id} piece={p} index={i} assembled={assembled} reduceMotion={reduceMotion} animating={animating}>
            <PieceFace id={p.id} live={live} animating={animating} />
          </PieceShell>
        ))}
      </div>

      {/* Cursor that "drags" the image block into place */}
      {!reduceMotion && (
        <motion.div
          className="pointer-events-none absolute z-30"
          initial={false}
          animate={
            assembled
              ? { left: 430, top: CHROME + 150, opacity: live ? 0 : 1 }
              : { left: 540, top: CHROME + 30, opacity: 1 }
          }
          transition={{ duration: 0.6, ease: EASE, delay: assembled ? 0.1 : 0 }}
        >
          <svg width="22" height="22" viewBox="0 0 16 16" fill="none" className="drop-shadow-md">
            <path
              d="M2.5 1.5L13.5 7.5L8.2 9.1L6.2 14.2L2.5 1.5Z"
              fill="#0f172a"
              stroke="#fff"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
        </motion.div>
      )}

      {/* Phone that pops in once the site is live */}
      <AnimatePresence>
        {live && (
          <motion.div
            key={`phone-${cycle}`}
            className="absolute z-20"
            style={{ left: -86, top: 205 }}
            initial={reduceMotion ? false : { opacity: 0, y: 60, rotate: -14, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, rotate: -6, scale: 1 }}
            exit={{ opacity: 0, y: 40, rotate: -12, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 160, damping: 18 }}
          >
            <motion.div
              animate={animating ? { y: [0, -8, 0] } : { y: 0 }}
              transition={animating ? { duration: 3.4, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}
              className="w-[118px] rounded-[22px] border-[3px] border-slate-900 bg-white p-2 shadow-[0_30px_60px_-24px_rgb(15_23_42/0.45)]"
            >
              <div className="mx-auto mb-2 h-1 w-8 rounded-full bg-slate-200" />
              <div className="space-y-1.5">
                <div className="h-14 rounded-lg bg-[linear-gradient(135deg,var(--accent),color-mix(in_oklab,var(--accent)_45%,white))] transition-colors duration-700" />
                <div className="h-2 w-5/6 rounded bg-slate-800" />
                <div className="h-2 w-3/5 rounded bg-[var(--accent)] transition-colors duration-700" />
                <div className="h-5 rounded-md bg-[var(--accent)] transition-colors duration-700" />
                <div className="grid grid-cols-2 gap-1">
                  <div className="h-7 rounded-md bg-slate-100" />
                  <div className="h-7 rounded-md bg-slate-100" />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rating sticker */}
      <AnimatePresence>
        {live && (
          <motion.div
            key={`rating-${cycle}`}
            className="absolute z-20 flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-[0_16px_30px_-16px_rgb(15_23_42/0.35)]"
            style={{ right: -26, top: -18 }}
            initial={reduceMotion ? false : { opacity: 0, scale: 0.6, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.3 }}
          >
            <span className="text-xs font-semibold text-slate-800">Live</span>
            <span className="relative flex size-2">
              <span className={cn("absolute inline-flex size-full rounded-full bg-emerald-400 opacity-70", animating && "animate-ping")} />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PieceShell({
  piece,
  index,
  assembled,
  reduceMotion,
  animating,
  children,
}: {
  piece: Piece;
  index: number;
  assembled: boolean;
  reduceMotion: boolean;
  animating: boolean;
  children: ReactNode;
}) {
  const isNav = piece.id === "nav";
  return (
    <motion.div
      className="absolute"
      style={{ left: piece.x, top: piece.y, width: piece.w, height: piece.h, zIndex: assembled ? 1 : 10 + index }}
      initial={false}
      animate={
        assembled
          ? { x: 0, y: 0, rotate: 0, scale: 1 }
          : { x: piece.sx, y: piece.sy, rotate: piece.sr, scale: 0.9 }
      }
      transition={
        reduceMotion
          ? { duration: 0 }
          : assembled
            ? { type: "spring", stiffness: 220, damping: 18, mass: 0.7, delay: index * 0.06 }
            : { type: "spring", stiffness: 140, damping: 14, delay: (PIECES.length - index) * 0.03 }
      }
    >
      {/* gentle float while scattered */}
      <motion.div
        className="relative size-full"
        animate={!assembled && animating ? { y: [0, -9, 0] } : { y: 0 }}
        transition={
          !assembled && animating ? { duration: 2.6 + index * 0.3, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }
        }
      >
        <div
          className={cn(
            "relative size-full transition-[box-shadow,border-radius,background-color] duration-500",
            assembled
              ? cn(isNav ? "rounded-none" : "rounded-xl", "shadow-none")
              : "rounded-xl bg-white shadow-[0_24px_50px_-22px_rgb(15_23_42/0.4)]",
          )}
        >
          {children}
        </div>

        {/* Editor selection outline + handles while scattered */}
        <AnimatePresence>
          {!assembled && !reduceMotion && (
            <motion.div
              className="pointer-events-none absolute -inset-1.5 rounded-[14px] border-[1.5px] border-dashed border-[color:var(--accent)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              {["-top-1 -left-1", "-top-1 -right-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map((pos) => (
                <span
                  key={pos}
                  className={cn("absolute size-2 rounded-[2px] border-[1.5px] border-[color:var(--accent)] bg-white", pos)}
                />
              ))}
              <span className="absolute -top-6 left-0 rounded-md bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-medium text-white">
                {piece.label}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Snap flash on landing */}
        <AnimatePresence>
          {assembled && !reduceMotion && (
            <motion.div
              key="snap"
              className="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-[color:var(--accent)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.9, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, delay: index * 0.06 + 0.15 }}
            />
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Faces of the website pieces                                        */
/* ------------------------------------------------------------------ */

const accentBg = "bg-[var(--accent)] transition-colors duration-700";
const softBg = "bg-[var(--accent-soft)] transition-colors duration-700";

function PieceFace({ id, live, animating }: { id: string; live: boolean; animating: boolean }) {
  if (id === "nav") {
    return (
      <div className="flex h-full items-center justify-between border-b border-slate-100 px-5">
        <div className="flex items-center gap-2">
          <span className={cn("size-5 rounded-md", accentBg)} />
          <span className="h-2.5 w-16 rounded-full bg-slate-800" />
        </div>
        <div className="flex gap-4">
          <span className="h-2 w-10 rounded-full bg-slate-200" />
          <span className="h-2 w-12 rounded-full bg-slate-200" />
          <span className="h-2 w-9 rounded-full bg-slate-200" />
        </div>
        <span className={cn("h-6 w-[4.5rem] rounded-lg", accentBg)} />
      </div>
    );
  }

  if (id === "copy") {
    return (
      <div className="flex h-full flex-col justify-center p-3">
        <span className={cn("h-4 w-24 rounded-full", softBg)} />
        <p className="mt-3 font-heading text-[26px] leading-[1.05] font-semibold tracking-tight text-slate-900">
          Grow your
          <br />
          <span className="text-[color:var(--accent)] transition-colors duration-700">business online.</span>
        </p>
        <div className="mt-3 flex gap-2">
          <motion.span
            className={cn("h-8 w-24 rounded-lg", accentBg)}
            animate={live && animating ? { scale: [1, 1.06, 1] } : { scale: 1 }}
            transition={{ duration: 1.6, repeat: live && animating ? Infinity : 0, ease: "easeInOut" }}
          />
          <span className="h-8 w-20 rounded-lg border border-slate-200" />
        </div>
      </div>
    );
  }

  if (id === "media") {
    return (
      <div className="relative h-full overflow-hidden rounded-xl bg-[linear-gradient(135deg,var(--accent),color-mix(in_oklab,var(--accent)_40%,white))] transition-colors duration-700">
        <div className="absolute -top-8 -right-8 size-32 rounded-full bg-white/20" />
        <div className="absolute -bottom-10 -left-6 size-28 rounded-full bg-white/15" />
        {/* mini chart */}
        <div className="absolute inset-x-4 bottom-4 flex h-20 items-end gap-2">
          {[40, 62, 48, 78, 66, 96].map((h, i) => (
            <motion.span
              key={i}
              className="flex-1 rounded-t-md bg-white/80"
              initial={false}
              animate={{ height: live ? `${h}%` : "18%" }}
              transition={{ duration: 0.7, delay: live ? 0.2 + i * 0.07 : 0, ease: EASE }}
            />
          ))}
        </div>
        <div className="absolute top-4 left-4 h-2.5 w-16 rounded-full bg-white/70" />
      </div>
    );
  }

  // cards
  return (
    <div className="flex h-full flex-col justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3">
      <span className={cn("size-7 rounded-lg", softBg)}>
        <span className={cn("m-2 block size-3 rounded-sm", accentBg)} />
      </span>
      <div className="space-y-1.5">
        <span className="block h-2 w-3/4 rounded-full bg-slate-700" />
        <span className="block h-1.5 w-full rounded-full bg-slate-200" />
      </div>
    </div>
  );
}
