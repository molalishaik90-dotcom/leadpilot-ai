"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Mail,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { ConsentPreferencesButton } from "@/components/consent/ConsentPreferencesButton";
import { Badge } from "@/components/ui/Badge";
import { GRIEVANCE_EMAIL, LEGAL_BRAND_NAME } from "@/lib/legal";

interface DataPrivacyPanelProps {
  userEmail: string;
  organizationId: string;
  businessName: string | null;
}

/**
 * Logged-in workspace Data & Privacy controls with an accessible confirmation modal
 * generating a pre-filled DPDP erasure mailto request containing email and organization ID.
 */
export function DataPrivacyPanel({
  userEmail,
  organizationId,
  businessName,
}: DataPrivacyPanelProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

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

  const workspaceLabel = businessName?.trim() || "Not specified";
  const subject = `DPDP Account & Data Deletion Request (${userEmail || "Account Owner"})`;
  const requestBody = [
    `Hello ${LEGAL_BRAND_NAME} Support & Grievance Desk,`,
    "",
    "Please process a permanent account and workspace data deletion request under the DPDP Act:",
    "",
    `- Logged-in User Email: ${userEmail || "Unavailable"}`,
    `- Organization ID: ${organizationId}`,
    `- Workspace / Gym Name: ${workspaceLabel}`,
    "",
    "I understand that upon verification this request will delete:",
    "- Our organization workspace and settings",
    "- All stored leads and enquiry records",
    "- All scheduled and completed follow-up reminders",
    "- My account profile and login credentials",
    "",
    "Please verify ownership and confirm once erasure is complete (within 30 days).",
  ].join("\n");

  const mailtoHref = `mailto:${GRIEVANCE_EMAIL}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(requestBody)}`;

  async function handleCopyRequest() {
    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      setCopyError(
        `Clipboard copy is unavailable. Please email ${GRIEVANCE_EMAIL} with your email and organization ID.`
      );
      return;
    }

    try {
      await navigator.clipboard.writeText(
        `To: ${GRIEVANCE_EMAIL}\nSubject: ${subject}\n\n${requestBody}`
      );
      setCopyError(null);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2500);
    } catch {
      setCopyError(
        `Unable to copy automatically. Please email ${GRIEVANCE_EMAIL} directly.`
      );
    }
  }

  return (
    <>
      <section className="glass-panel rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-500/10 text-emerald-300">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold tracking-tight text-slate-50">
                Data &amp; Privacy
              </h2>
              <p className="mt-0.5 text-xs text-slate-300">
                Manage DPDP Act privacy preferences, consent withdrawal, and
                account erasure requests.
              </p>
            </div>
          </div>
          <Badge variant="emerald">DPDP Act Controls</Badge>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-4 text-xs">
            <p className="font-medium uppercase tracking-wider text-slate-300">
              Workspace Identity
            </p>
            <dl className="mt-2.5 space-y-1.5">
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-slate-300">Account Email</dt>
                <dd className="font-medium text-slate-100">
                  {userEmail || "—"}
                </dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-slate-300">Organization ID</dt>
                <dd className="font-mono text-sky-300">{organizationId}</dd>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <dt className="text-slate-300">Gym / Studio</dt>
                <dd className="font-medium text-slate-100">{workspaceLabel}</dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800/90 bg-slate-950/60 p-4 text-xs">
            <div className="space-y-1.5">
              <p className="font-medium uppercase tracking-wider text-slate-300">
                Privacy &amp; Erasure SLA
              </p>
              <p className="leading-relaxed text-slate-200">
                Verified deletion requests are processed within{" "}
                <strong className="text-slate-50">30 days</strong> (well within
                the 90-day DPDP Act limit). Review our{" "}
                <Link
                  href="/privacy"
                  className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
                >
                  Privacy Policy
                </Link>{" "}
                or public{" "}
                <Link
                  href="/data-deletion"
                  className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
                >
                  Data Deletion Page
                </Link>
                .
              </p>
            </div>
            <ConsentPreferencesButton variant="panel-button" />
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 rounded-xl border border-red-400/25 bg-red-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-100">
              Account &amp; Workspace Data Deletion
            </p>
            <p className="text-xs leading-relaxed text-slate-300">
              Permanently erase your organization, leads, follow-ups, and
              account profile after safe email verification.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setCopyError(null);
              setCopied(false);
              setModalOpen(true);
            }}
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-2 text-xs font-semibold text-red-100 transition-colors hover:border-red-400/60 hover:bg-red-500/25 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Request Account &amp; Data Deletion
          </button>
        </div>
      </section>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="data-privacy-delete-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
        >
          <div className="glass-panel relative w-full max-w-lg rounded-2xl border-red-400/30 p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-400/35 bg-red-500/15 text-red-300">
                  <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3
                    id="data-privacy-delete-title"
                    className="font-display text-lg font-bold text-slate-50"
                  >
                    Confirm Account &amp; Data Deletion Request
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    Requests are reviewed for safety and fulfilled within 30 days.
                  </p>
                </div>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close deletion confirmation dialog"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/80 text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-xs leading-relaxed text-slate-200">
              <p>
                Once your deletion request is verified by our Grievance &amp;
                Support team, all of the following workspace data will be
                permanently erased:
              </p>
              <ul className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5">
                <li className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400"
                  />
                  <span>
                    <strong className="text-slate-100">Organization:</strong>{" "}
                    Workspace settings, business profile ({workspaceLabel}), and
                    public <span className="font-mono">/join/[slug]</span> link.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400"
                  />
                  <span>
                    <strong className="text-slate-100">Leads:</strong> Every
                    saved lead name, phone number, enquiry source, status, and
                    fitness note.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400"
                  />
                  <span>
                    <strong className="text-slate-100">Follow-Ups:</strong> All
                    scheduled and completed IST callback reminders and AI usage
                    logs.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400"
                  />
                  <span>
                    <strong className="text-slate-100">Account Profile:</strong>{" "}
                    Your login profile ({userEmail || "your account"}) and
                    session access.
                  </span>
                </li>
              </ul>

              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-slate-300">
                <p>
                  <strong className="text-slate-100">Included Identifiers:</strong>{" "}
                  Email{" "}
                  <span className="font-mono text-sky-300">
                    {userEmail || "—"}
                  </span>{" "}
                  · Org ID{" "}
                  <span className="font-mono text-sky-300">
                    {organizationId}
                  </span>
                </p>
              </div>

              {copyError && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-400/35 bg-red-500/10 px-3 py-2 text-red-200"
                >
                  {copyError}
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-4">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex min-h-10 cursor-pointer items-center rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
              >
                Cancel
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyRequest}
                  className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-sky-400/50 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  {copied ? (
                    <>
                      <Check
                        className="h-3.5 w-3.5 text-emerald-300"
                        aria-hidden="true"
                      />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy Request
                    </>
                  )}
                </button>

                <a
                  href={mailtoHref}
                  onClick={() => setModalOpen(false)}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-red-900/30 transition-colors hover:from-red-500 hover:to-rose-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  Send Deletion Request Email
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
