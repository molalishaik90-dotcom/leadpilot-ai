import { Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

interface SplashLoaderProps {
  label?: string;
}

/**
 * Lightweight zero-fetch splash fallback rendered immediately during iOS Home Screen
 * launch or route transitions to prevent a blank dark screen.
 */
export function SplashLoader({ label = "Loading LeadPilot AI..." }: SplashLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center bg-[#050914] px-6 text-center"
    >
      <div className="flex flex-col items-center gap-5">
        <BrandLogo />
        <div className="flex items-center gap-2.5 text-xs font-medium text-slate-300">
          <Loader2
            className="h-4 w-4 animate-spin text-sky-400"
            aria-hidden="true"
          />
          <span>{label}</span>
        </div>
      </div>
    </div>
  );
}
