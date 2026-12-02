"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP);

type NodeId = "web" | "mobile" | "admin" | "api" | "db" | "jobs" | "ai" | "vector";

interface DiagramNode {
  id: NodeId;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sub: string;
  tone?: "ink" | "violet";
}

const nodes: DiagramNode[] = [
  { id: "web", x: 24, y: 28, w: 168, h: 66, label: "Web app", sub: "Next.js · SSR" },
  { id: "mobile", x: 216, y: 28, w: 168, h: 66, label: "Mobile app", sub: "React Native" },
  { id: "admin", x: 408, y: 28, w: 168, h: 66, label: "Dashboard", sub: "Internal tools" },
  { id: "api", x: 150, y: 190, w: 300, h: 74, label: "API layer", sub: "Auth · validation · rate limits", tone: "ink" },
  { id: "db", x: 24, y: 372, w: 168, h: 66, label: "PostgreSQL", sub: "Row-level security" },
  { id: "jobs", x: 216, y: 372, w: 168, h: 66, label: "Workers", sub: "Queues · email" },
  { id: "ai", x: 408, y: 312, w: 168, h: 66, label: "AI service", sub: "LLM + retrieval", tone: "violet" },
  { id: "vector", x: 408, y: 430, w: 168, h: 62, label: "Vector index", sub: "Embeddings" },
];

const edges: { id: string; from: NodeId; to: NodeId; d: string; duration: number }[] = [
  { id: "e1", from: "web", to: "api", d: "M108 94 V142 Q108 150 116 150 H222 Q230 150 230 158 V190", duration: 3.2 },
  { id: "e2", from: "mobile", to: "api", d: "M300 94 V190", duration: 2.4 },
  { id: "e3", from: "admin", to: "api", d: "M492 94 V142 Q492 150 484 150 H378 Q370 150 370 158 V190", duration: 3.4 },
  { id: "e4", from: "api", to: "db", d: "M230 264 V316 Q230 324 222 324 H116 Q108 324 108 332 V372", duration: 3.6 },
  { id: "e5", from: "api", to: "jobs", d: "M300 264 V372", duration: 2.6 },
  { id: "e6", from: "api", to: "ai", d: "M450 227 H484 Q492 227 492 235 V312", duration: 2.8 },
  { id: "e7", from: "ai", to: "vector", d: "M492 378 V430", duration: 1.8 },
];

export function SystemDiagram({ className }: { className?: string }) {
  const scope = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<NodeId | null>(null);
  // Packets are added after mount so server and client markup match.
  const [showPackets, setShowPackets] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setShowPackets(!query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from(
            "[data-edge]",
            {
              strokeDashoffset: (_i: number, el: SVGPathElement) => el.getTotalLength(),
              strokeDasharray: (_i: number, el: SVGPathElement) => el.getTotalLength(),
              duration: 0.9,
              stagger: 0.05,
              clearProps: "strokeDasharray,strokeDashoffset",
            },
            0.35,
          );
      });
      return () => mm.revert();
    },
    { scope },
  );

  const touches = (edge: (typeof edges)[number]) => active !== null && (edge.from === active || edge.to === active);
  const related = new Set<NodeId>(
    active ? edges.filter((e) => e.from === active || e.to === active).flatMap((e) => [e.from, e.to]) : [],
  );

  return (
    <div ref={scope} className={cn("relative", className)}>
      <svg
        viewBox="0 0 600 520"
        role="img"
        aria-labelledby="diagram-title diagram-desc"
        className="h-auto w-full overflow-visible"
      >
        <title id="diagram-title">Example product architecture</title>
        <desc id="diagram-desc">
          A web app, a mobile app and an internal dashboard share one secure API layer, which connects to a PostgreSQL
          database, background workers and an AI service backed by a vector index.
        </desc>

        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {edges.map((edge) => (
            <path
              key={edge.id}
              data-edge=""
              d={edge.d}
              strokeWidth={touches(edge) ? 1.75 : 1.25}
              className={cn(
                "transition-[stroke,opacity] duration-300",
                touches(edge)
                  ? edge.to === "ai" || edge.from === "ai"
                    ? "stroke-violet"
                    : "stroke-brand"
                  : "stroke-[#c9d0da]",
                active && !touches(edge) && "opacity-30",
              )}
            />
          ))}
        </g>

        {nodes.map((node) => {
          const isActive = active === node.id;
          const dimmed = active !== null && !isActive && !related.has(node.id);
          const ink = node.tone === "ink";
          const violet = node.tone === "violet";
          return (
            <g
              key={node.id}
              data-node=""
              onPointerEnter={() => setActive(node.id)}
              onPointerLeave={() => setActive(null)}
              style={{ animationDelay: `${nodes.indexOf(node) * 60}ms` }}
              className={cn(
                "cursor-default transition-opacity duration-300 animate-in fade-in fill-mode-both duration-500",
                dimmed && "opacity-40",
              )}
            >
              <rect
                x={node.x}
                y={node.y}
                width={node.w}
                height={node.h}
                rx={10}
                className={cn(
                  "transition-[stroke,fill] duration-300",
                  ink ? "fill-ink" : "fill-white",
                  ink ? "stroke-ink" : violet ? "stroke-violet/60" : isActive ? "stroke-brand" : "stroke-[#d7dce3]",
                )}
                strokeWidth={1.25}
              />
              <rect
                x={node.x + 14}
                y={node.y + 17}
                width={8}
                height={8}
                rx={1.6}
                className={ink ? "fill-[#60a5fa]" : violet ? "fill-violet" : "fill-brand"}
              />
              <text
                x={node.x + 30}
                y={node.y + 26}
                className={cn("font-heading text-[15px] font-medium", ink ? "fill-white" : "fill-[#111827]")}
              >
                {node.label}
              </text>
              <text
                x={node.x + 14}
                y={node.y + node.h - 17}
                className={cn("font-mono text-[11px] tracking-wide", ink ? "fill-white/60" : "fill-[#6b7280]")}
              >
                {node.sub}
              </text>
            </g>
          );
        })}
        {/* Data packets travel along the edges; not rendered under reduced motion. */}
        {showPackets && (
          <g aria-hidden="true" className="pointer-events-none animate-in fade-in duration-700">
            {edges.map((edge, i) => (
              <circle
                key={edge.id}
                data-packet=""
                r={3}
                className={edge.to === "ai" || edge.from === "ai" ? "fill-violet" : "fill-brand"}
              >
                <animateMotion
                  dur={`${edge.duration}s`}
                  begin={`${((i * 0.37) % 1.8).toFixed(2)}s`}
                  repeatCount="indefinite"
                  path={edge.d}
                  keyPoints="0;1"
                  keyTimes="0;1"
                  calcMode="linear"
                />
              </circle>
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}
