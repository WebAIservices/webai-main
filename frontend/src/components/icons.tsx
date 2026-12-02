import {
  AppWindow,
  Blocks,
  Bot,
  Briefcase,
  Building,
  Car,
  Cloud,
  Dumbbell,
  Factory,
  Gauge,
  Globe,
  GraduationCap,
  HardHat,
  HeartPulse,
  Landmark,
  Layers,
  Library,
  type LucideIcon,
  MessageSquare,
  PenTool,
  Plane,
  Plug,
  Rocket,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Truck,
  Users,
  Utensils,
  WandSparkles,
  Workflow,
  Wrench,
} from "lucide-react";
import type { SocialPlatform } from "@agency/shared/config/site";
import { cn } from "@/lib/utils";

const iconMap: Record<string, LucideIcon> = {
  globe: Globe,
  "app-window": AppWindow,
  smartphone: Smartphone,
  blocks: Blocks,
  "shopping-bag": ShoppingBag,
  layers: Layers,
  rocket: Rocket,
  sparkles: Sparkles,
  bot: Bot,
  wand: WandSparkles,
  "message-square": MessageSquare,
  library: Library,
  workflow: Workflow,
  "pen-tool": PenTool,
  cloud: Cloud,
  plug: Plug,
  gauge: Gauge,
  "shield-check": ShieldCheck,
  wrench: Wrench,
  users: Users,
  building: Building,
  "hard-hat": HardHat,
  "heart-pulse": HeartPulse,
  "graduation-cap": GraduationCap,
  landmark: Landmark,
  utensils: Utensils,
  plane: Plane,
  truck: Truck,
  factory: Factory,
  briefcase: Briefcase,
  car: Car,
  dumbbell: Dumbbell,
};

export function Icon({ name, className, strokeWidth = 1.6 }: { name?: string; className?: string; strokeWidth?: number }) {
  const Component = (name && iconMap[name]) || Blocks;
  return <Component aria-hidden="true" className={cn("size-5", className)} strokeWidth={strokeWidth} />;
}

const socialPaths: Record<SocialPlatform, string> = {
  linkedin:
    "M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z",
  github:
    "M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57L9 21.07c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.81 1.3 3.5 1 .1-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22l-.01 3.29c0 .31.2.69.82.57A12 12 0 0 0 12 .3",
  x: "M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.58-6.64 7.58H.48l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93zm-1.29 19.5h2.04L6.48 3.24H4.3l13.31 17.41z",
  instagram:
    "M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.64.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92-.06-1.27-.07-1.64-.07-4.85s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.69.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.2-4.35-2.62-6.78-6.98-6.98C15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.41-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z",
  youtube:
    "M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z",
  dribbble:
    "M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24zm7.93 5.53a10.2 10.2 0 0 1 2.32 6.38c-.34-.07-3.72-.76-7.12-.33l-.25-.6c-.2-.47-.42-.95-.65-1.41 3.76-1.53 5.47-3.73 5.7-4.04zM12 1.77c2.6 0 4.97.97 6.77 2.57-.18.26-1.73 2.33-5.38 3.7A54.6 54.6 0 0 0 9.55 2.05 10.3 10.3 0 0 1 12 1.77zm-4.36.97a65 65 0 0 1 3.8 5.9 38 38 0 0 1-9.43 1.24 10.27 10.27 0 0 1 5.63-7.14zM1.74 12.02v-.33c.36.01 4.94.07 9.65-1.34.27.53.53 1.07.77 1.6l-.37.11c-4.87 1.57-7.46 5.86-7.68 6.22a10.2 10.2 0 0 1-2.37-6.26zM12 22.27a10.2 10.2 0 0 1-6.3-2.17c.17-.35 2.09-4.04 7.42-5.9l.06-.02a42.6 42.6 0 0 1 2.19 7.78A10.2 10.2 0 0 1 12 22.27zm5.08-1.6a44.3 44.3 0 0 0-2-7.31c3.17-.5 5.95.33 6.3.44a10.25 10.25 0 0 1-4.3 6.87z",
};

export function SocialIcon({ platform, className }: { platform: SocialPlatform; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-4", className)} fill="currentColor">
      <path d={socialPaths[platform]} />
    </svg>
  );
}
