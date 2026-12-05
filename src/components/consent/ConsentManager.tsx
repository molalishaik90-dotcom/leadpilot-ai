"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Lock, ShieldCheck, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  OPEN_CONSENT_MODAL_EVENT,
  saveConsentPreferences,
  useConsentState,
} from "@/lib/consent/consent";

/**
 * Global, hydration-safe privacy consent banner and preferences modal.
 * Persists choices via first-party cookie/localStorage and enforces opt-in analytics gating.
 */
export function ConsentManager() {
  const { hydrated, consent } = useConsentState();
  const [modalOpen, setModalOpen] = useState(false);
  const [analyticsDraft, setAnalyticsDraft] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    function handleOpenModal() {
      setAnalyticsDraft(consent.analytics);
      setModalOpen(true);
    }

    window.addEventListener(OPEN_CONSENT_MODAL_EVENT, handleOpenModal);
    return () => {
      window.removeEventListener(OPEN_CONSENT_MODAL_EVENT, handleOpenModal);
    };
  }, [consent.analytics]);

  useEffect(() => {
    if (!modalOpen) {
      return;
    }

    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setModalOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [modalOpen]);

  if (!hydrated) {
    return null;
  }

  const showBanner = consent.updatedAt === null && !modalOpen;

  function handleAcceptAll() {
    saveConsentPreferences(true);
    setAnalyticsDraft(true);
    setModalOpen(false);
  }

  function handleRejectOptional() {
    saveConsentPreferences(false);
    setAnalyticsDraft(false);
    setModalOpen(false);
  }

  function handleSaveCustom() {
    saveConsentPreferences(analyticsDraft);
    setModalOpen(false);
  }

  return (
    <>
      {showBanner && (
        <aside
          aria-label="Cookie and privacy consent banner"
          className="fixed inset-x-0 bottom-0 z-50 p-3 sm:p-5"
        >
          <div className="glass-panel mx-auto max-w-4xl rounded-2xl border-sky-400/30 p-4 shadow-2xl shadow-slate-950/90 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-300">
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Privacy &amp; Cookie Preferences</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
                  LeadPilot AI uses strictly necessary session cookies for login
                  and workspace security. Optional analytics remain off unless
                  you opt in. Review our{" "}
                  <Link
                    href="/privacy"
                    className="font-medium text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
                  >
                    Privacy Policy
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/cookies"
                    className="font-medium text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
                  >
                    Cookie Policy
                  </Link>
                  .
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAnalyticsDraft(consent.updatedAt ? consent.analytics : false);
                    setModalOpen(true);
                  }}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-sky-400/50 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  Preferences
                </button>
                <button
                  type="button"
                  onClick={handleRejectOptional}
                  className="inline-flex min-h-10 cursor-pointer items-center rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-sky-400/50 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  Essential Only
                </button>
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 ring-1 ring-sky-300/25 transition-colors hover:from-blue-500 hover:to-sky-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Accept
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="consent-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
        >
          <div className="glass-panel relative w-full max-w-lg rounded-2xl border-slate-700/80 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h2
                  id="consent-modal-title"
                  className="font-display text-lg font-bold text-slate-50"
                >
                  Cookie &amp; Privacy Preferences
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  Manage how LeadPilot AI stores browser preferences. You can
                  update or withdraw optional consent anytime.
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close privacy preferences"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/80 text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Lock
                      className="h-4 w-4 shrink-0 text-emerald-300"
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold text-slate-100">
                      Strictly Necessary Storage
                    </span>
                  </div>
                  <span className="rounded-full border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-200">
                    Always Active
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  Required for authenticated Supabase login sessions, CSRF/form
                  protection, and remembering your consent choice. Cannot be
                  switched off because core sign-in and workspace security rely
                  on it.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-4">
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor="consent-analytics-toggle"
                    className="cursor-pointer text-sm font-semibold text-slate-100"
                  >
                    Optional Product Analytics
                  </label>
                  <button
                    id="consent-analytics-toggle"
                    type="button"
                    role="switch"
                    aria-checked={analyticsDraft}
                    onClick={() => setAnalyticsDraft((prev) => !prev)}
                    className={cn(
                      "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
                      analyticsDraft
                        ? "border-sky-400/60 bg-blue-600"
                        : "border-slate-600 bg-slate-800"
                    )}
                  >
                    <span className="sr-only">
                      Toggle optional product analytics consent
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                        analyticsDraft ? "translate-x-5" : "translate-x-1"
                      )}
                    />
                  </button>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  Helps us understand aggregated feature usage without advertising
                  trackers. Disabled by default until you explicitly enable it.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <Link
                  href="/cookies"
                  onClick={() => setModalOpen(false)}
                  className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
                >
                  Cookie Policy
                </Link>
                <Link
                  href="/privacy"
                  onClick={() => setModalOpen(false)}
                  className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
                >
                  Privacy Policy
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleRejectOptional}
                  className="inline-flex min-h-10 cursor-pointer items-center rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-sky-400/50 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  {consent.analytics ? "Withdraw / Essential Only" : "Essential Only"}
                </button>
                <button
                  type="button"
                  onClick={handleSaveCustom}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-sky-400/40 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-100 transition-colors hover:bg-sky-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  Save Preferences
                </button>
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-600/25 ring-1 ring-sky-300/25 transition-colors hover:from-blue-500 hover:to-sky-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Accept
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
