import Image from "next/image";
import { cn } from "@/lib/utils";
import { siteConfig } from "@agency/shared/config/site";

export function LogoMark({ className }: { className?: string }) {
  return (
    <Image src={siteConfig.logo.square} alt="" width={256} height={256} className={cn("size-7 shrink-0", className)} />
  );
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  if (compact) return <LogoMark className={className} />;

  return (
    <Image
      src={siteConfig.logo.full}
      alt={siteConfig.name}
      width={1412}
      height={183}
      unoptimized
      className={cn("h-auto w-52 max-w-full sm:w-[228px]", className)}
    />
  );
}
