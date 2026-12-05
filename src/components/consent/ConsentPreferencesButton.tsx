"use client";

import { SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/cn";
import { openConsentModal, useConsentState } from "@/lib/consent/consent";

interface ConsentPreferencesButtonProps {
  variant?: "footer-link" | "panel-button";
  className?: string;
}

/** Interactive trigger opening the global Cookie & Privacy Preferences modal. */
export function ConsentPreferencesButton({
  variant = "footer-link",
  className,
}: ConsentPreferencesButtonProps) {
  const { hydrated, consent } = useConsentState();

  if (variant === "panel-button") {
    return (
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={openConsentModal}
          className={cn(
            "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 ring-1 ring-sky-300/25 transition-colors hover:from-blue-500 hover:to-sky-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
            className
          )}
        >
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Manage Consent Settings
        </button>
        {hydrated && (
          <span className="text-xs text-slate-300">
            Current choice:{" "}
            <strong className="font-semibold text-slate-100">
              {consent.updatedAt
                ? consent.analytics
                  ? "Necessary + Optional Analytics enabled"
                  : "Strictly Necessary only (optional off)"
                : "Strictly Necessary only (no optional consent granted)"}
            </strong>
          </span>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={openConsentModal}
      className={cn(
        "cursor-pointer text-left text-sm text-slate-300 transition-colors hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400",
        className
      )}
    >
      Manage Consent
    </button>
  );
}
