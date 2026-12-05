import Link from "next/link";
import { Send } from "lucide-react";

interface BrandLogoProps {
  href?: string;
}

/** LeadPilot AI brand lockup with vector emblem and wordmark. */
export function BrandLogo({ href = "/" }: BrandLogoProps) {
  return (
    <Link
      href={href}
      className="group inline-flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
    >
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-blue-600 to-sky-400 shadow-lg shadow-blue-600/30 ring-1 ring-white/20 transition-transform duration-200 group-hover:scale-105"
      >
        <Send className="h-4 w-4 -translate-x-0.5 translate-y-0.5 text-white" />
      </span>
      <span className="whitespace-nowrap shrink-0 font-display text-lg font-bold tracking-tight text-slate-50">
        LeadPilot{" "}
        <span className="bg-gradient-to-r from-sky-300 to-blue-400 bg-clip-text text-transparent">
          AI
        </span>
      </span>
    </Link>
  );
}
