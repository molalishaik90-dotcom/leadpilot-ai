import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type BadgeVariant = "accent" | "emerald" | "neutral";

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  accent: "border-sky-400/30 bg-sky-400/10 text-sky-300",
  emerald: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  neutral: "border-slate-700/80 bg-slate-800/70 text-slate-300",
};

/** Compact pill badge for status labels, section eyebrows, and tags. */
export function Badge({
  children,
  variant = "accent",
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium tracking-wide",
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
