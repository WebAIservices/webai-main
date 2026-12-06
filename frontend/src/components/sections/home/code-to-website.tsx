"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { Check, Code2, Globe, Lock, Monitor, Smartphone, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type Stage = 0 | 1 | 2 | 3;

interface CodeToken {
  text: string;
  tone?: "keyword" | "tag" | "attr" | "string" | "muted";
}

interface CodeLine {
  id: string;
  indent: number;
  tokens: CodeToken[];
  componentTag?: string;
}

const CODE_LINES: CodeLine[] = [
  {
    id: "fn",
    indent: 0,
    tokens: [
      { text: "export ", tone: "keyword" },
      { text: "function ", tone: "keyword" },
      { text: "ClientPlatform", tone: "tag" },
      { text: "() {", tone: "muted" },
    ],
  },
  {
    id: "ret",
    indent: 1,
    tokens: [
      { text: "return ", tone: "keyword" },
      { text: "<", tone: "muted" },
      { text: "Layout", tone: "tag" },
      { text: " theme=", tone: "attr" },
      { text: '"clean"', tone: "string" },
      { text: ">", tone: "muted" },
    ],
  },
  {
    id: "nav",
    indent: 2,
    componentTag: "Navbar",
    tokens: [
      { text: "<", tone: "muted" },
      { text: "Navbar", tone: "tag" },
      { text: " links=", tone: "attr" },
      { text: "{3}", tone: "string" },
      { text: " cta=", tone: "attr" },
      { text: '"Start"', tone: "string" },
      { text: " />", tone: "muted" },
    ],
  },
  {
    id: "hero",
    indent: 2,
    componentTag: "Hero",
    tokens: [
      { text: "<", tone: "muted" },
      { text: "Hero", tone: "tag" },
      { text: " liveMetrics", tone: "attr" },
      { text: " aiSearch", tone: "attr" },
      { text: " />", tone: "muted" },
    ],
  },
  {
    id: "grid",
    indent: 2,
    componentTag: "FeatureGrid",
    tokens: [
      { text: "<", tone: "muted" },
      { text: "FeatureGrid", tone: "tag" },
      { text: " cols=", tone: "attr" },
      { text: "{3}", tone: "string" },
      { text: " responsive", tone: "attr" },
      { text: " />", tone: "muted" },
    ],
  },
  {
    id: "end",
    indent: 1,
    tokens: [
      { text: "</", tone: "muted" },
      { text: "Layout", tone: "tag" },
      { text: ">", tone: "muted" },
    ],
  },
];

const STAGES: { label: string; badge: string; durationMs: number }[] = [
  { label: "Writing components", badge: "01 · Code", durationMs: 2700 },
  { label: "Assembling UI blocks", badge: "02 · Build", durationMs: 2600 },
  { label: "Polished live site", badge: "03 · Live", durationMs: 2300 },
  { label: "Responsive on mobile", badge: "04 · Mobile", durationMs: 2600 },
];

const TOKEN_CLASSES: Record<NonNullable<CodeToken["tone"]>, string> = {
  keyword: "text-violet font-medium",
  tag: "text-brand font-medium",
  attr: "text-slate-600",
  string: "text-emerald-700",
  muted: "text-slate-400",
};

const EASE = [0.22, 1, 0.36, 1] as const;

export function CodeToWebsiteStage({ className }: { className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.25 });
  const reduceMotion = useReducedMotion();

  const [stage, setStage] = useState<Stage>(0);
  const [typedLines, setTypedLines] = useState<number>(CODE_LINES.length);
  const [paused, setPaused] = useState(false);

  const effectiveStage: Stage = reduceMotion ? 3 : stage;
  const effectiveTypedLines = reduceMotion ? CODE_LINES.length : typedLines;

  // Auto-advance choreography across the ~10.2s loop while visible.
  useEffect(() => {
    if (reduceMotion || !inView || paused) return;
    const duration = STAGES[stage].durationMs;
    const timer = window.setTimeout(() => {
      setStage((prev) => ((prev + 1) % STAGES.length) as Stage);
    }, duration);
    return () => window.clearTimeout(timer);
  }, [stage, reduceMotion, inView, paused]);

  // Step through code lines smoothly during Stage 0 ("Writing components").
  useEffect(() => {
    if (reduceMotion || !inView) return;
    if (stage !== 0) {
      const doneTimer = window.setTimeout(() => setTypedLines(CODE_LINES.length), 0);
      return () => window.clearTimeout(doneTimer);
    }

    const timers: number[] = [];
    timers.push(window.setTimeout(() => setTypedLines(1), 60));
    for (let i = 2; i <= CODE_LINES.length; i += 1) {
      timers.push(window.setTimeout(() => setTypedLines(i), (i - 1) * 360));
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [stage, reduceMotion, inView]);

  const showPreview = effectiveStage >= 1;
  const showPolish = effectiveStage >= 2;
  const showMobile = effectiveStage >= 3;

  return (
    <div
      ref={rootRef}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      className={cn(
        "relative overflow-hidden rounded-2xl border border-input bg-card p-3 shadow-[0_24px_48px_-32px_rgb(11_17_32/0.24)] sm:p-4 lg:p-5",
        className,
      )}
      aria-label="Interactive illustration showing clean React code transforming into a responsive website"
    >
      {/* Subtle blueprint grid and soft brand wash */}
      <div
        aria-hidden="true"
        className="bg-grid pointer-events-none absolute inset-0 opacity-65 [mask-image:radial-gradient(ellipse_90%_85%_at_65%_45%,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-16 size-64 rounded-full bg-brand-soft/90 blur-3xl"
      />

      {/* Top pipeline status bar */}
      <div className="relative mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
        <div className="flex items-center gap-2">
          <span className="relative flex size-2.5" aria-hidden="true">
            {!reduceMotion && (
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand/60 opacity-75" />
            )}
            <span className="relative inline-flex size-2.5 rounded-full bg-brand" />
          </span>
          <span className="font-mono text-[11px] font-medium text-foreground">
            {STAGES[effectiveStage].label}
          </span>
        </div>

        <div className="flex items-center gap-1.5" role="tablist" aria-label="Build sequence">
          {STAGES.map((item, idx) => {
            const active = effectiveStage === idx;
            return (
              <button
                key={item.badge}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={item.label}
                onClick={() => {
                  setStage(idx as Stage);
                  setTypedLines(idx === 0 ? 1 : CODE_LINES.length);
                }}
                className={cn(
                  "rounded-full px-2 py-0.5 font-mono text-[10px] transition-colors",
                  active
                    ? "bg-brand text-white"
                    : "bg-secondary text-muted-foreground hover:text-foreground",
                )}
              >
                {item.badge.split(" · ")[1]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main animated stage */}
      <div className="relative min-h-[19.5rem] sm:min-h-[21rem]">
        {/* Code Editor Card */}
        <motion.div
          initial={false}
          animate={
            reduceMotion
              ? { x: 0, y: 0, scale: 1, opacity: 1 }
              : showPreview
                ? { x: 0, y: 0, scale: 0.96, opacity: 0.92 }
                : { x: 0, y: 10, scale: 1, opacity: 1 }
          }
          transition={{ duration: 0.55, ease: EASE }}
          className={cn(
            "relative z-10 rounded-xl border border-input bg-white/95 shadow-[0_12px_28px_-18px_rgb(11_17_32/0.22)] backdrop-blur-sm transition-[width] duration-500",
            showPreview ? "w-full sm:w-[58%]" : "w-full sm:w-[88%]",
          )}
        >
          {/* Editor title bar */}
          <div className="flex items-center justify-between border-b border-border px-3 py-2">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="size-2 rounded-full bg-slate-300" />
              <span className="size-2 rounded-full bg-slate-300" />
              <span className="size-2 rounded-full bg-slate-300" />
            </div>
            <div className="flex items-center gap-1.5 font-mono text-[10.5px] text-muted-foreground">
              <Code2 className="size-3 text-brand" aria-hidden="true" />
              <span>app/page.tsx</span>
            </div>
            <span className="rounded bg-brand-soft px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-brand">
              TSX
            </span>
          </div>

          {/* Code lines */}
          <div className="space-y-1 p-2.5 font-mono text-[11px] leading-[1.55] sm:p-3 sm:text-[11.5px]">
            {CODE_LINES.map((line, index) => {
              const visible = index < effectiveTypedLines;
              const isActiveLine = effectiveStage === 0 && index === effectiveTypedLines - 1;
              const isSpawned = showPreview && Boolean(line.componentTag);

              return (
                <motion.div
                  key={line.id}
                  initial={false}
                  animate={{
                    opacity: visible ? 1 : 0.14,
                    x: visible ? 0 : -4,
                  }}
                  transition={{ duration: 0.28, ease: EASE }}
                  className={cn(
                    "relative flex items-center justify-between gap-2 rounded px-1.5 py-0.5 transition-colors duration-300",
                    isActiveLine && "bg-brand-soft/85 ring-1 ring-brand/25",
                    isSpawned && "bg-slate-50/90",
                  )}
                >
                  <div className="flex min-w-0 items-center overflow-hidden whitespace-nowrap">
                    <span className="mr-2.5 w-3 shrink-0 select-none text-[10px] text-slate-300">
                      {index + 1}
                    </span>
                    <span style={{ paddingLeft: `${line.indent * 0.75}rem` }}>
                      {line.tokens.map((token, tIdx) => (
                        <span
                          key={`${line.id}-${tIdx}`}
                          className={token.tone ? TOKEN_CLASSES[token.tone] : undefined}
                        >
                          {token.text}
                        </span>
                      ))}
                      {isActiveLine && !reduceMotion && (
                        <motion.span
                          aria-hidden="true"
                          animate={{ opacity: [1, 0, 1] }}
                          transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                          className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-[2px] bg-brand align-baseline"
                        />
                      )}
                    </span>
                  </div>

                  {isSpawned && (
                    <motion.span
                      initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, ease: EASE }}
                      className="hidden shrink-0 items-center gap-1 rounded-full bg-brand-soft px-1.5 py-0.5 text-[9px] font-medium text-brand sm:inline-flex"
                    >
                      <span className="size-1 rounded-full bg-brand" />
                      UI
                    </motion.span>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Connector pulse from code to browser */}
        <AnimatePresence>
          {showPreview && !reduceMotion && (
            <motion.div
              key="connector-pulse"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              aria-hidden="true"
              className="pointer-events-none relative z-20 my-1.5 flex items-center justify-center sm:my-0 sm:hidden"
            >
              <span className="inline-flex items-center gap-1 rounded-full border border-brand/25 bg-brand-soft px-2 py-0.5 font-mono text-[10px] text-brand">
                <Sparkles className="size-3" />
                Compiled to UI
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Browser Preview Window */}
        <motion.div
          initial={false}
          animate={
            reduceMotion
              ? { opacity: 1, y: 0, scale: 1 }
              : showPreview
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0.2, y: 18, scale: 0.95 }
          }
          transition={{ duration: 0.6, ease: EASE }}
          className={cn(
            "relative z-20 rounded-xl border border-input bg-white shadow-[0_22px_44px_-24px_rgb(11_17_32/0.3)] sm:absolute sm:right-0 sm:bottom-2 sm:w-[72%]",
            !showPreview && "pointer-events-none",
          )}
        >
          {/* Browser Chrome */}
          <div className="flex items-center justify-between gap-2 border-b border-border bg-slate-50/90 px-3 py-2 rounded-t-xl">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="size-2 rounded-full bg-rose-400/75" />
              <span className="size-2 rounded-full bg-amber-400/75" />
              <span className="size-2 rounded-full bg-emerald-400/75" />
            </div>
            <div className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-border bg-white px-2.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              <Lock className="size-2.5 text-emerald-600" aria-hidden="true" />
              <span className="truncate">app.webaiservices.com</span>
            </div>
            <div className="flex items-center gap-1 text-muted-foreground" aria-hidden="true">
              <Monitor className={cn("size-3.5 transition-colors", !showMobile && showPreview && "text-brand")} />
              <Smartphone className={cn("size-3.5 transition-colors", showMobile && "text-brand")} />
            </div>
          </div>

          {/* Assembled Website Inside Browser */}
          <div className="relative overflow-hidden rounded-b-xl bg-white p-3 sm:p-3.5">
            {/* Subtle sheen sweep during Stage 2 (Polish) */}
            {showPolish && !reduceMotion && (
              <motion.div
                aria-hidden="true"
                initial={{ x: "-100%", opacity: 0 }}
                animate={{ x: "180%", opacity: [0, 0.55, 0] }}
                transition={{ duration: 1.15, ease: "easeInOut" }}
                className="pointer-events-none absolute inset-y-0 left-0 z-30 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-blue-100/70 to-transparent"
              />
            )}

            {/* 1. Assembled Navbar */}
            <motion.div
              initial={false}
              animate={showPreview ? { opacity: 1, y: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.4, delay: reduceMotion ? 0 : 0.08, ease: EASE }}
              className="flex items-center justify-between border-b border-slate-100 pb-2"
            >
              <div className="flex items-center gap-1.5">
                <span className="grid size-4 place-items-center rounded bg-brand text-[9px] font-bold text-white">
                  W
                </span>
                <span className="h-2 w-14 rounded-full bg-slate-800" />
              </div>
              <div className="hidden items-center gap-2 sm:flex">
                <span className="h-1.5 w-7 rounded-full bg-slate-200" />
                <span className="h-1.5 w-8 rounded-full bg-slate-200" />
                <span className="h-1.5 w-6 rounded-full bg-slate-200" />
              </div>
              <span className="rounded-md bg-brand px-2 py-0.5 text-[9px] font-medium text-white">
                Get Quote
              </span>
            </motion.div>

            {/* 2. Assembled Hero Block */}
            <motion.div
              initial={false}
              animate={showPreview ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: 0.45, delay: reduceMotion ? 0 : 0.22, ease: EASE }}
              className="mt-2.5 grid items-center gap-2.5 sm:grid-cols-[1.2fr_1fr]"
            >
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 font-mono text-[9px] font-medium text-brand">
                  <Globe className="size-2.5" aria-hidden="true" />
                  Production ready
                </span>
                <div className="mt-1.5 space-y-1.5">
                  <div className="h-2.5 w-11/12 rounded bg-slate-900" />
                  <div className="h-2.5 w-8/12 rounded bg-brand" />
                  <div className="h-1.5 w-10/12 rounded bg-slate-200" />
                </div>
                <div className="mt-2.5 flex items-center gap-1.5">
                  <motion.span
                    animate={
                      showPolish && !reduceMotion
                        ? { scale: [1, 0.94, 1], boxShadow: ["0 0 0 0 rgb(37 99 235 / 0)", "0 0 0 4px rgb(37 99 235 / 0.22)", "0 0 0 0 rgb(37 99 235 / 0)"] }
                        : { scale: 1 }
                    }
                    transition={{ duration: 0.7, delay: 0.55 }}
                    className="inline-flex items-center gap-1 rounded-md bg-brand px-2.5 py-1 text-[9.5px] font-medium text-white"
                  >
                    Launch app
                  </motion.span>
                  <span className="rounded-md border border-slate-200 px-2 py-1 text-[9.5px] font-medium text-slate-600">
                    Demo
                  </span>
                </div>
              </div>

              {/* Mini live analytics card inside the preview */}
              <div className="rounded-lg border border-slate-200/80 bg-slate-50/80 p-2">
                <div className="flex items-center justify-between text-[9px]">
                  <span className="font-mono text-slate-500">Growth</span>
                  <span className="font-mono font-semibold text-emerald-700">+42%</span>
                </div>
                <div className="mt-2 flex h-10 items-end gap-1" aria-hidden="true">
                  {[38, 52, 46, 70, 64, 92].map((height, barIdx) => (
                    <motion.span
                      key={barIdx}
                      initial={false}
                      animate={{
                        height: showPolish ? `${height}%` : showPreview ? `${Math.max(22, height * 0.65)}%` : "15%",
                      }}
                      transition={{ duration: 0.5, delay: reduceMotion ? 0 : barIdx * 0.05, ease: EASE }}
                      className={cn(
                        "flex-1 rounded-t-sm",
                        barIdx === 5 ? "bg-brand" : "bg-brand/30",
                      )}
                    />
                  ))}
                </div>
              </div>
            </motion.div>

            {/* 3. Assembled 3-Card Feature Grid */}
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {["Web App", "API Layer", "AI Agent"].map((title, cardIdx) => (
                <motion.div
                  key={title}
                  initial={false}
                  animate={showPreview ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                  transition={{
                    duration: 0.4,
                    delay: reduceMotion ? 0 : 0.36 + cardIdx * 0.09,
                    ease: EASE,
                  }}
                  className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="size-3.5 rounded bg-brand-soft ring-1 ring-brand/20" />
                    {showPolish && (
                      <Check className="size-2.5 text-emerald-600" aria-hidden="true" />
                    )}
                  </div>
                  <p className="mt-1.5 text-[9.5px] font-medium text-slate-800">{title}</p>
                  <div className="mt-1 h-1.5 w-4/5 rounded bg-slate-200" />
                </motion.div>
              ))}
            </div>

            {/* Simulated Cursor interaction during Polish stage */}
            <AnimatePresence>
              {showPolish && !showMobile && !reduceMotion && (
                <motion.div
                  key="preview-cursor"
                  aria-hidden="true"
                  initial={{ opacity: 0, x: 165, y: -15 }}
                  animate={{ opacity: [0, 1, 1, 0], x: [165, 62, 62, 74], y: [-15, -72, -72, -66] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.5, times: [0, 0.45, 0.72, 1], ease: EASE }}
                  className="pointer-events-none absolute bottom-4 left-4 z-30"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="drop-shadow-sm">
                    <path
                      d="M2.5 1.5L13.5 7.5L8.2 9.1L6.2 14.2L2.5 1.5Z"
                      fill="#0b1120"
                      stroke="#ffffff"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                  </svg>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Mobile Responsive Phone Preview (slides in at Stage 3) */}
        <AnimatePresence>
          {showMobile && (
            <motion.div
              key="mobile-preview"
              initial={reduceMotion ? false : { opacity: 0, x: 24, y: 18, scale: 0.92 }}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 16, y: 12, scale: 0.94 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="relative z-30 mt-3 ml-auto w-[9.75rem] rounded-[1.15rem] border-[3px] border-ink bg-white p-2 shadow-[0_18px_36px_-16px_rgb(11_17_32/0.42)] sm:absolute sm:right-2 sm:bottom-0 sm:mt-0"
            >
              {/* Phone notch */}
              <div className="mx-auto mb-1.5 h-1 w-8 rounded-full bg-slate-200" aria-hidden="true" />
              <div className="space-y-1.5 rounded-lg bg-slate-50 p-1.5">
                <div className="flex items-center justify-between">
                  <span className="size-3 rounded bg-brand" />
                  <span className="h-1.5 w-5 rounded bg-slate-300" />
                </div>
                <div className="space-y-1 pt-0.5">
                  <div className="h-2 w-full rounded bg-slate-900" />
                  <div className="h-2 w-3/4 rounded bg-brand" />
                </div>
                <div className="h-4 w-full rounded bg-brand text-center font-mono text-[8px] leading-4 font-medium text-white">
                  Responsive UI
                </div>
                <div className="grid grid-cols-2 gap-1">
                  <div className="h-6 rounded border border-slate-200 bg-white" />
                  <div className="h-6 rounded border border-slate-200 bg-white" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Caption footer */}
      <div className="relative mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5 text-[11px] text-muted-foreground">
        <span>
          <span className="font-medium text-foreground">From TSX to live product.</span>{" "}
          Clean architecture, fast iteration.
        </span>
        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-700">
          <span className="size-1.5 rounded-full bg-emerald-600" />
          200 OK
        </span>
      </div>
    </div>
  );
}
