import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost";

const BASE_CLASSES =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:cursor-not-allowed disabled:opacity-50";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-600/25 ring-1 ring-sky-300/25 hover:from-blue-500 hover:to-sky-500 hover:shadow-blue-500/35",
  secondary:
    "border border-slate-700/80 bg-slate-900/70 text-slate-100 hover:border-sky-400/50 hover:bg-slate-800/80",
  ghost:
    "text-slate-300 hover:bg-slate-800/60 hover:text-white",
};

interface ButtonLinkProps {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
  onClick?: () => void;
}

/** Styled anchor link matching the SaaS button system. */
export function ButtonLink({
  href,
  children,
  variant = "primary",
  className,
  onClick,
}: ButtonLinkProps) {
  return (
    <a
      href={href}
      onClick={onClick}
      className={cn(BASE_CLASSES, VARIANT_CLASSES[variant], className)}
    >
      {children}
    </a>
  );
}

interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

/** Styled interactive button matching the SaaS button system. */
export function ActionButton({
  variant = "primary",
  className,
  type = "button",
  children,
  ...props
}: ActionButtonProps) {
  return (
    <button
      type={type}
      className={cn(BASE_CLASSES, VARIANT_CLASSES[variant], className)}
      {...props}
    >
      {children}
    </button>
  );
}
