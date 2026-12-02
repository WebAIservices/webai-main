"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ProcessStep } from "@/types/content";
import { cn } from "@/lib/utils";

/**
 * Interactive delivery timeline implemented as an accessible tab list
 * (arrow keys, Home/End, roving tabindex).
 */
export function ProcessTimeline({ steps }: { steps: ProcessStep[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();
  const reduce = useReducedMotion();
  const step = steps[active]!;

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const keys: Record<string, number> = {
      ArrowRight: (active + 1) % steps.length,
      ArrowDown: (active + 1) % steps.length,
      ArrowLeft: (active - 1 + steps.length) % steps.length,
      ArrowUp: (active - 1 + steps.length) % steps.length,
      Home: 0,
      End: steps.length - 1,
    };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <div role="tablist" aria-orientation="vertical" aria-label="Development process" onKeyDown={onKeyDown} className="relative">
          {/* Track runs between the first and last step centres (item height 3.65rem). */}
          <span aria-hidden="true" className="absolute top-[1.825rem] bottom-[1.825rem] left-[1.05rem] w-px bg-border">
            <motion.span
              className="absolute inset-x-0 top-0 bg-brand"
              initial={false}
              animate={{ height: `${(active / Math.max(1, steps.length - 1)) * 100}%` }}
              transition={{ duration: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
            />
          </span>
          {steps.map((s, i) => {
            const selected = i === active;
            return (
                <button
                  key={s.number}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  role="tab"
                  type="button"
                  id={`${id}-tab-${i}`}
                  aria-selected={selected}
                  aria-controls={`${id}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(i)}
                  className="group relative flex w-full items-center gap-5 rounded-lg py-3 pr-3 text-left"
                >
                  <span
                    className={cn(
                      "relative z-10 grid size-[2.15rem] shrink-0 place-items-center rounded-full border font-mono text-[0.72rem] transition-colors duration-300",
                      selected
                        ? "border-brand bg-brand text-white"
                        : i < active
                          ? "border-brand/50 bg-background text-brand"
                          : "border-border bg-background text-muted-foreground group-hover:border-foreground/30",
                    )}
                  >
                    {s.number}
                  </span>
                  <span
                    className={cn(
                      "font-heading text-[1.05rem] transition-colors duration-300",
                      selected ? "font-medium text-foreground" : "text-muted-foreground group-hover:text-foreground",
                    )}
                  >
                    {s.title}
                  </span>
                </button>
            );
          })}
        </div>
      </div>

      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${active}`}
        className="relative min-h-[22rem] rounded-2xl border border-border bg-background p-7 sm:p-10 lg:col-span-7"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step.number}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="type-meta text-brand">
              Phase {step.number} / {String(steps.length).padStart(2, "0")}
            </p>
            <h3 className="type-h3 mt-4">{step.title}</h3>
            <p className="mt-3 text-[1.05rem] leading-relaxed text-muted-foreground">{step.summary}</p>
            <ul className="mt-8 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {step.activities.map((activity) => (
                <li key={activity} className="flex gap-3 text-[0.95rem]">
                  <span aria-hidden="true" className="mt-[0.55em] size-1.5 shrink-0 rounded-[1px] bg-brand" />
                  {activity}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex items-center gap-3 border-t border-border pt-6">
              <span className="type-eyebrow text-muted-foreground">Output</span>
              <span className="text-[0.95rem] font-medium">{step.output}</span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
