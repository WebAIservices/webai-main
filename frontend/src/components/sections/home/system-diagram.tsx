"use client";

import { useEffect, useId, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { AppWindow, Boxes, Database, Layers3, Monitor, Smartphone, Sparkles, Workflow, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(useGSAP);

type NodeId = "web" | "mobile" | "admin" | "api" | "db" | "jobs" | "ai" | "vector";
type DiagramLayout = "wide" | "compact";
type Bounds = [x: number, y: number, width: number, height: number];

interface DiagramNode {
  id: NodeId;
  label: string;
  sub: string;
  icon: LucideIcon;
  compactSub?: [string, string];
}

const nodes: DiagramNode[] = [
  { id: "web", label: "Web app", sub: "Next.js · SSR", icon: Monitor },
  { id: "mobile", label: "Mobile app", sub: "React Native", icon: Smartphone },
  { id: "admin", label: "Dashboard", sub: "Internal tools", compactSub: ["Internal", "tools"], icon: AppWindow },
  { id: "api", label: "API layer", sub: "Auth · validation · rate limits", icon: Workflow },
  { id: "db", label: "PostgreSQL", sub: "Row-level security", compactSub: ["Row-level", "security"], icon: Database },
  { id: "jobs", label: "Workers", sub: "Queues · email", compactSub: ["Queues ·", "email"], icon: Boxes },
  { id: "ai", label: "AI service", sub: "LLM + retrieval", compactSub: ["LLM +", "retrieval"], icon: Sparkles },
  { id: "vector", label: "Vector index", sub: "Embeddings", icon: Layers3 },
];

const bounds: Record<DiagramLayout, Record<NodeId, Bounds>> = {
  wide: {
    web: [10, 12, 184, 66],
    mobile: [208, 12, 184, 66],
    admin: [406, 12, 184, 66],
    api: [153, 142, 294, 72],
    db: [10, 278, 184, 66],
    jobs: [208, 278, 184, 66],
    ai: [406, 278, 184, 66],
    vector: [406, 374, 184, 60],
  },
  compact: {
    web: [4, 8, 92, 75],
    mobile: [104, 8, 92, 75],
    admin: [204, 8, 92, 75],
    api: [26, 129, 248, 62],
    db: [4, 241, 92, 79],
    jobs: [104, 241, 92, 79],
    ai: [204, 241, 92, 79],
    vector: [204, 345, 92, 68],
  },
};

const edges: { from: NodeId; to: NodeId; duration: number; wide: string; compact: string }[] = [
  {
    from: "web", to: "api", duration: 3.2,
    wide: "M102 78 V103 Q102 110 109 110 H218 Q225 110 225 117 V142",
    compact: "M50 83 V100 Q50 106 56 106 H106 Q112 106 112 112 V129",
  },
  { from: "mobile", to: "api", duration: 2.4, wide: "M300 78 V142", compact: "M150 83 V129" },
  {
    from: "admin", to: "api", duration: 3.4,
    wide: "M498 78 V103 Q498 110 491 110 H382 Q375 110 375 117 V142",
    compact: "M250 83 V100 Q250 106 244 106 H194 Q188 106 188 112 V129",
  },
  {
    from: "api", to: "db", duration: 3.6,
    wide: "M225 214 V239 Q225 246 218 246 H109 Q102 246 102 253 V278",
    compact: "M112 191 V208 Q112 214 106 214 H56 Q50 214 50 220 V241",
  },
  { from: "api", to: "jobs", duration: 2.6, wide: "M300 214 V278", compact: "M150 191 V241" },
  {
    from: "api", to: "ai", duration: 2.8,
    wide: "M447 178 H491 Q498 178 498 185 V278",
    compact: "M274 160 H280 Q286 160 286 166 V212 Q286 218 280 218 H256 Q250 218 250 224 V241",
  },
  { from: "ai", to: "vector", duration: 1.8, wide: "M498 344 V374", compact: "M250 320 V345" },
];

function isAiEdge({ from, to }: (typeof edges)[number]) {
  return from === "ai" || to === "ai";
}

interface DiagramGraphicProps {
  layout: DiagramLayout;
  id: string;
  active: NodeId | null;
  showPackets: boolean;
  onHover: (node: NodeId | null) => void;
  onFocus: (node: NodeId | null) => void;
}

function DiagramGraphic({ layout, id, active, showPackets, onHover, onFocus }: DiagramGraphicProps) {
  const compact = layout === "compact";
  const activeEdges = edges.filter(({ from, to }) => from === active || to === active);
  const related = new Set(activeEdges.flatMap(({ from, to }) => [from, to]));

  return (
    <svg
      viewBox={compact ? "0 0 300 425" : "0 0 600 448"}
      role="group"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      className={cn("h-auto w-full overflow-visible", compact ? "block @min-[26rem]:hidden" : "hidden @min-[26rem]:block")}
    >
      <title id={`${id}-title`}>Example product architecture</title>
      <desc id={`${id}-description`}>
        A web app, a mobile app and an internal dashboard share one secure API layer, which connects to a PostgreSQL
        database, background workers and an AI service backed by a vector index.
      </desc>
      <defs>
        <linearGradient id={`${id}-node`} x2="0" y2="1">
          <stop stopColor="var(--paper)" />
          <stop offset="1" stopColor="color-mix(in srgb, var(--brand) 3%, var(--paper))" />
        </linearGradient>
        <linearGradient id={`${id}-api`} x2="1" y2="1">
          <stop stopColor="var(--ink)" />
          <stop offset="1" stopColor="color-mix(in srgb, var(--brand) 23%, var(--ink))" />
        </linearGradient>
        <linearGradient id={`${id}-ai`} x2="1" y2="1">
          <stop stopColor="var(--paper)" />
          <stop offset="1" stopColor="color-mix(in srgb, var(--violet) 8%, var(--paper))" />
        </linearGradient>
      </defs>

      <g aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {edges.map((edge) => {
          const highlighted = activeEdges.includes(edge);
          const violet = isAiEdge(edge);
          return (
            <path
              key={`${edge.from}-${edge.to}`}
              data-edge=""
              d={edge[layout]}
              strokeWidth={highlighted ? 2.2 : 1.7}
              className={cn(
                "transition-[stroke,opacity] duration-300",
                highlighted
                  ? violet ? "stroke-violet" : "stroke-brand"
                  : violet ? "stroke-violet/45" : "stroke-brand/36",
                active && !highlighted && "opacity-45",
              )}
            />
          );
        })}
      </g>

      {nodes.map(({ id: nodeId, label, sub, icon: Icon, compactSub }) => {
        const [x, y, w, h] = bounds[layout][nodeId];
        const api = nodeId === "api";
        const ai = nodeId === "ai";
        const stacked = compact && !api;
        const highlighted = nodeId === active;
        const dimmed = active !== null && !related.has(nodeId);
        const inset = stacked ? 9 : 11;
        const iconSize = stacked ? 22 : 32;
        const textX = x + (stacked ? inset : 52);
        const detailY = stacked ? y + 59 : y + h / 2 + 13;
        const fill = api ? "api" : ai ? "ai" : "node";
        return (
          <g
            key={nodeId}
            role="group"
            aria-label={`${label}. ${sub}.`}
            tabIndex={0}
            onFocus={() => onFocus(nodeId)}
            onBlur={() => onFocus(null)}
            onPointerEnter={(event) => {
              if (event.pointerType !== "touch") onHover(nodeId);
            }}
            onPointerLeave={() => onHover(null)}
            className={cn("cursor-default outline-none transition-opacity duration-300", dimmed && "opacity-55")}
          >
            <rect
              x={x}
              y={y + 4}
              width={w}
              height={h}
              rx={11}
              className={cn("drop-shadow-[0_3px_5px_rgb(11_17_32/0.09)]", api ? "fill-brand-strong" : ai ? "fill-violet/18" : "fill-brand/13")}
            />
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              rx={11}
              fill={`url(#${id}-${fill})`}
              strokeWidth={highlighted ? 2 : 1.15}
              className={cn(
                "transition-[stroke] duration-300",
                api ? highlighted ? "stroke-blue-400" : "stroke-brand/75"
                  : ai ? highlighted ? "stroke-violet" : "stroke-violet/50"
                    : highlighted ? "stroke-brand" : "stroke-[#c9d7ed]",
              )}
            />
            <rect
              x={x + inset}
              y={stacked ? y + 8 : y + (h - iconSize) / 2}
              width={iconSize}
              height={iconSize}
              rx={stacked ? 6 : 8}
              className={api ? "fill-white/13" : ai ? "fill-violet/11" : "fill-brand-soft"}
            />
            <Icon
              x={x + inset + (stacked ? 4 : 7)}
              y={stacked ? y + 12 : y + (h - iconSize) / 2 + 7}
              width={stacked ? 14 : 18}
              height={stacked ? 14 : 18}
              strokeWidth={1.75}
              aria-hidden="true"
              className={api ? "text-blue-300" : ai ? "text-violet" : "text-brand"}
            />
            <text
              x={textX}
              y={stacked ? y + 45 : y + h / 2 - 4}
              className={cn("font-heading font-semibold", api ? "fill-white" : "fill-foreground",
                stacked ? "text-[13px]" : api ? "text-[19px]" : "text-[17px]")}
            >
              {label}
            </text>
            <text
              x={textX}
              y={detailY}
              className={cn("font-mono", api ? "fill-blue-100" : "fill-muted-foreground", compact ? "text-[10px]" : "text-[11.5px]")}
            >
              {stacked && compactSub ? (
                <>
                  <tspan x={textX}>{compactSub[0]}</tspan>
                  <tspan x={textX} dy={12}>{compactSub[1]}</tspan>
                </>
              ) : sub}
            </text>
          </g>
        );
      })}

      {showPackets && (
        <g aria-hidden="true" className="pointer-events-none motion-safe:animate-in motion-safe:fade-in duration-700">
          {edges.map((edge, index) => (
            <circle
              key={`${edge.from}-${edge.to}`}
              data-packet=""
              r={compact ? 2.8 : 3.5}
              strokeWidth={1.2}
              className={cn("stroke-paper", isAiEdge(edge) ? "fill-violet" : "fill-brand", active && !activeEdges.includes(edge) && "opacity-30")}
            >
              <animateMotion
                dur={`${edge.duration}s`}
                begin={`${-index * 0.31}s`}
                repeatCount="indefinite"
                path={edge[layout]}
              />
            </circle>
          ))}
        </g>
      )}
    </svg>
  );
}

export function SystemDiagram({ className }: { className?: string }) {
  const scope = useRef<HTMLDivElement>(null);
  const id = useId();
  const [hovered, setHovered] = useState<NodeId | null>(null);
  const [focused, setFocused] = useState<NodeId | null>(null);
  const [showPackets, setShowPackets] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setShowPackets(!query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-edge]", {
        strokeDashoffset: (_i: number, el: SVGPathElement) => el.getTotalLength(),
        strokeDasharray: (_i: number, el: SVGPathElement) => el.getTotalLength(),
        duration: 0.65,
        stagger: 0.025,
        clearProps: "strokeDasharray,strokeDashoffset",
        ease: "power2.out",
      });
    });
    return () => mm.revert();
  }, { scope });

  return (
    <div ref={scope} className={cn("@container relative", className)}>
      <DiagramGraphic
        layout="wide"
        id={`${id}-wide`}
        active={hovered ?? focused}
        showPackets={showPackets}
        onHover={setHovered}
        onFocus={setFocused}
      />
      <DiagramGraphic
        layout="compact"
        id={`${id}-compact`}
        active={hovered ?? focused}
        showPackets={showPackets}
        onHover={setHovered}
        onFocus={setFocused}
      />
    </div>
  );
}
