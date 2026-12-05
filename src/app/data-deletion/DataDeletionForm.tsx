"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ListChecks,
  Mail,
  Send,
  User,
} from "lucide-react";
import { ActionButton } from "@/components/ui/ButtonLink";
import { Badge } from "@/components/ui/Badge";
import { GRIEVANCE_EMAIL, LEGAL_BRAND_NAME } from "@/lib/legal";
import { normalizeTextInput } from "@/lib/security/input";

const MAX_NAME_LENGTH = 80;
const MAX_CONTACT_LENGTH = 120;
const MAX_GYM_NAME_LENGTH = 80;

const EMAIL_FORMAT_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_FORMAT_REGEX = /^\+?[0-9()\-\s]{7,20}$/;

const REQUEST_TYPES = ["Gym Lead Data", "Gym Owner Account"] as const;
type DeletionRequestType = (typeof REQUEST_TYPES)[number];
const ALLOWED_REQUEST_TYPES = new Set<string>(REQUEST_TYPES);

interface ValidatedDeletionRequest {
  fullName: string;
  contactIdentifier: string;
  requestType: DeletionRequestType;
  gymName: string | null;
}

function isValidEmailOrPhone(value: string): boolean {
  if (EMAIL_FORMAT_REGEX.test(value)) {
    return true;
  }
  const digits = value.replace(/\D/g, "");
  return (
    PHONE_FORMAT_REGEX.test(value) &&
    digits.length >= 7 &&
    digits.length <= 15
  );
}

function buildMailtoHref(data: ValidatedDeletionRequest): {
  href: string;
  plainText: string;
} {
  const subject = `DPDP Data Deletion Request - ${data.requestType} (${data.fullName})`;
  const bodyLines = [
    `Hello ${LEGAL_BRAND_NAME} Support & Grievance Desk,`,
    "",
    "I am submitting a request for erasure of personal data under the DPDP Act & DPDP Rules:",
    "",
    `- Request Type: ${data.requestType}`,
    `- Full Name: ${data.fullName}`,
    `- Email or Phone Number: ${data.contactIdentifier}`,
    `- Gym Name (Optional): ${data.gymName ?? "Not specified"}`,
    "- Source: Public Data Deletion Request Form (/data-deletion)",
    "",
    "Please verify my request and confirm once erasure is completed (within 30 days).",
    "",
    "Thank you,",
    data.fullName,
  ];
  const plainText = bodyLines.join("\n");
  const href = `mailto:${GRIEVANCE_EMAIL}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(plainText)}`;

  return { href, plainText };
}

/**
 * Public DPDP-compliant erasure request form.
 * Validates inputs safely on the client and prepares a verifiable mailto/copy request
 * without executing unauthenticated deletes against Supabase.
 */
export function DataDeletionForm() {
  const [fullName, setFullName] = useState("");
  const [contactIdentifier, setContactIdentifier] = useState("");
  const [requestType, setRequestType] = useState<string>("");
  const [gymName, setGymName] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<ValidatedDeletionRequest | null>(
    null
  );
  const [botIgnored, setBotIgnored] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  function clearCopyTimer() {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    setCopied(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearCopyTimer();

    // Silently disregard automated submissions filling the hidden honeypot field.
    if (honeypot.trim().length > 0) {
      setErrorMessage(null);
      setBotIgnored(true);
      return;
    }

    const nameResult = normalizeTextInput(fullName, {
      preserveNewlines: false,
      maxRawScan: 250,
    });
    if (
      nameResult.tooLarge ||
      !nameResult.text ||
      nameResult.text.length > MAX_NAME_LENGTH ||
      !/[\p{L}\p{N}]/u.test(nameResult.text)
    ) {
      setErrorMessage(
        `Please enter your full name (${MAX_NAME_LENGTH} characters or fewer).`
      );
      return;
    }

    const contactResult = normalizeTextInput(contactIdentifier, {
      preserveNewlines: false,
      maxRawScan: 300,
    });
    if (
      contactResult.tooLarge ||
      !contactResult.text ||
      contactResult.text.length > MAX_CONTACT_LENGTH ||
      !isValidEmailOrPhone(contactResult.text)
    ) {
      setErrorMessage(
        "Please enter a valid email address or phone number (7–15 digits) so we can locate and verify your records."
      );
      return;
    }

    const typeResult = normalizeTextInput(requestType, {
      preserveNewlines: false,
      maxRawScan: 60,
    });
    if (typeResult.tooLarge || !ALLOWED_REQUEST_TYPES.has(typeResult.text)) {
      setErrorMessage(
        'Please choose whether this request relates to "Gym Lead Data" or a "Gym Owner Account".'
      );
      return;
    }

    const gymResult = normalizeTextInput(gymName, {
      preserveNewlines: false,
      maxRawScan: 250,
    });
    if (gymResult.tooLarge || gymResult.text.length > MAX_GYM_NAME_LENGTH) {
      setErrorMessage(
        `Gym name must be ${MAX_GYM_NAME_LENGTH} characters or fewer.`
      );
      return;
    }

    setErrorMessage(null);
    setBotIgnored(false);
    setSubmitted({
      fullName: nameResult.text,
      contactIdentifier: contactResult.text,
      requestType: typeResult.text as DeletionRequestType,
      gymName: gymResult.text.length > 0 ? gymResult.text : null,
    });
  }

  if (botIgnored) {
    return (
      <section className="glass-panel rounded-2xl p-6 text-center sm:p-8">
        <Badge variant="emerald" className="mb-3">
          Request Noted
        </Badge>
        <h2 className="font-display text-xl font-bold text-slate-50">
          Thank you
        </h2>
        <p className="mt-2 text-sm text-slate-300">
          Please contact{" "}
          <a
            href={`mailto:${GRIEVANCE_EMAIL}`}
            className="text-sky-300 underline decoration-sky-400/40 underline-offset-2"
          >
            {GRIEVANCE_EMAIL}
          </a>{" "}
          for any verified data deletion request.
        </p>
      </section>
    );
  }

  if (submitted) {
    const { href: mailtoHref, plainText } = buildMailtoHref(submitted);

    async function handleCopyDetails() {
      if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
        setErrorMessage(
          `Clipboard copy is unavailable. Please email ${GRIEVANCE_EMAIL} directly with your details.`
        );
        return;
      }

      try {
        await navigator.clipboard.writeText(
          `To: ${GRIEVANCE_EMAIL}\nSubject: DPDP Data Deletion Request - ${submitted?.requestType} (${submitted?.fullName})\n\n${plainText}`
        );
        setErrorMessage(null);
        setCopied(true);
        copyTimerRef.current = window.setTimeout(() => {
          setCopied(false);
          copyTimerRef.current = null;
        }, 2500);
      } catch {
        setErrorMessage(
          `Unable to copy automatically. Please email ${GRIEVANCE_EMAIL} directly.`
        );
      }
    }

    return (
      <section
        role="status"
        className="glass-panel rounded-2xl border-emerald-400/30 p-6 sm:p-8"
      >
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-300">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <Badge variant="emerald" className="mt-4">
            Verification Step Ready
          </Badge>
          <h2 className="font-display mt-3 text-2xl font-bold tracking-tight text-slate-50">
            Send Your Verified Deletion Request
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-200">
            To protect accounts and enquiries from unauthorized deletion, records
            are never erased blindly from the browser. Click below to open your
            pre-filled email to{" "}
            <span className="font-semibold text-sky-300">{GRIEVANCE_EMAIL}</span>{" "}
            (or copy the details) so we can verify ownership and complete erasure
            within <strong className="text-slate-50">30 days</strong>.
          </p>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-red-400/35 bg-red-500/10 p-3 text-xs text-red-200"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-red-300"
              aria-hidden="true"
            />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/75 p-4 text-xs leading-relaxed text-slate-200">
          <p className="font-semibold uppercase tracking-wider text-sky-300">
            Prepared Request Summary
          </p>
          <dl className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <dt className="text-slate-400">Request Type</dt>
              <dd className="font-medium text-slate-100">
                {submitted.requestType}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">Full Name</dt>
              <dd className="font-medium text-slate-100">
                {submitted.fullName}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">Email / Phone Number</dt>
              <dd className="font-mono font-medium text-slate-100">
                {submitted.contactIdentifier}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">Gym Name</dt>
              <dd className="font-medium text-slate-100">
                {submitted.gymName ?? "Not specified"}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={mailtoHref}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 ring-1 ring-sky-300/25 transition-colors hover:from-blue-500 hover:to-sky-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Send Request via Email
            </a>

            <button
              type="button"
              onClick={handleCopyDetails}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/80 px-4 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:border-sky-400/50 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
                  Copied Details
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  Copy Details
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              clearCopyTimer();
              setErrorMessage(null);
              setSubmitted(null);
            }}
            className="cursor-pointer text-xs font-semibold text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
          >
            Edit Request Details
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="glass-panel rounded-2xl p-6 sm:p-8">
      <div className="border-b border-slate-800/80 pb-5">
        <h2 className="font-display text-xl font-bold tracking-tight text-slate-50">
          Submit a Data Deletion Request
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
          Enter the details associated with your gym trial enquiry or workspace
          account. We prepare a verifiable request ready to email safely to our
          grievance desk.
        </p>
      </div>

      {errorMessage && (
        <div
          id="data-deletion-error"
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-400/35 bg-red-500/10 p-3.5 text-sm text-red-200"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-red-300"
            aria-hidden="true"
          />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        {/* Hidden honeypot field to catch automated spam bots cleanly */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed -left-[9999px] -top-[9999px] h-0 w-0 overflow-hidden opacity-0"
        >
          <label htmlFor="deletion-company-fax">Company Fax</label>
          <input
            id="deletion-company-fax"
            name="company_fax"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="deletion-full-name"
              className="block text-sm font-medium text-slate-200"
            >
              Full Name{" "}
              <span aria-hidden="true" className="text-sky-300">
                *
              </span>
            </label>
            <div className="relative mt-1.5">
              <User
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
                aria-hidden="true"
              />
              <input
                id="deletion-full-name"
                name="fullName"
                type="text"
                autoComplete="name"
                required
                maxLength={MAX_NAME_LENGTH}
                value={fullName}
                aria-invalid={Boolean(errorMessage)}
                aria-describedby={
                  errorMessage ? "data-deletion-error" : undefined
                }
                onChange={(event) => {
                  setFullName(event.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="e.g. Aarav Mehta"
                className="h-11 w-full rounded-xl border border-slate-700/80 bg-slate-950/75 pl-10 pr-4 text-sm text-slate-50 placeholder:text-slate-400 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="deletion-contact"
              className="block text-sm font-medium text-slate-200"
            >
              Email or Phone Number{" "}
              <span aria-hidden="true" className="text-sky-300">
                *
              </span>
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
                aria-hidden="true"
              />
              <input
                id="deletion-contact"
                name="contactIdentifier"
                type="text"
                required
                maxLength={MAX_CONTACT_LENGTH}
                value={contactIdentifier}
                aria-invalid={Boolean(errorMessage)}
                aria-describedby={
                  errorMessage
                    ? "deletion-contact-hint data-deletion-error"
                    : "deletion-contact-hint"
                }
                onChange={(event) => {
                  setContactIdentifier(event.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="e.g. +91 98765 43210 or you@example.com"
                className="h-11 w-full rounded-xl border border-slate-700/80 bg-slate-950/75 pl-10 pr-4 text-sm text-slate-50 placeholder:text-slate-400 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
              />
            </div>
            <p
              id="deletion-contact-hint"
              className="mt-1 text-xs text-slate-300"
            >
              Used solely to locate and verify your records.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="deletion-request-type"
              className="block text-sm font-medium text-slate-200"
            >
              Request Type{" "}
              <span aria-hidden="true" className="text-sky-300">
                *
              </span>
            </label>
            <div className="relative mt-1.5">
              <ListChecks
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
                aria-hidden="true"
              />
              <select
                id="deletion-request-type"
                name="requestType"
                required
                value={requestType}
                aria-invalid={Boolean(errorMessage)}
                aria-describedby={
                  errorMessage ? "data-deletion-error" : undefined
                }
                onChange={(event) => {
                  setRequestType(event.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                className="h-11 w-full cursor-pointer appearance-none rounded-xl border border-slate-700/80 bg-slate-950/75 pl-10 pr-10 text-sm text-slate-50 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
              >
                <option value="" disabled className="bg-slate-950 text-slate-400">
                  Select request type...
                </option>
                {REQUEST_TYPES.map((option) => (
                  <option
                    key={option}
                    value={option}
                    className="bg-slate-950 text-slate-50"
                  >
                    {option}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
                aria-hidden="true"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="deletion-gym-name"
              className="block text-sm font-medium text-slate-200"
            >
              Gym Name{" "}
              <span className="text-xs font-normal text-slate-300">
                (optional)
              </span>
            </label>
            <div className="relative mt-1.5">
              <Building2
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
                aria-hidden="true"
              />
              <input
                id="deletion-gym-name"
                name="gymName"
                type="text"
                maxLength={MAX_GYM_NAME_LENGTH}
                value={gymName}
                aria-invalid={Boolean(errorMessage)}
                aria-describedby={
                  errorMessage ? "data-deletion-error" : undefined
                }
                onChange={(event) => {
                  setGymName(event.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="e.g. IronPeak Fitness Studio"
                className="h-11 w-full rounded-xl border border-slate-700/80 bg-slate-950/75 pl-10 pr-4 text-sm text-slate-50 placeholder:text-slate-400 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
              />
            </div>
          </div>
        </div>

        <ActionButton type="submit" variant="primary" className="mt-2 w-full">
          <Send className="h-4 w-4" aria-hidden="true" />
          Prepare Deletion Request
        </ActionButton>

        <p className="text-center text-xs leading-relaxed text-slate-300">
          Already logged into your gym account? Visit your{" "}
          <Link
            href="/dashboard/settings"
            className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
          >
            Account Settings
          </Link>{" "}
          for a one-click request pre-filled with your Workspace ID, or read our{" "}
          <Link
            href="/privacy"
            className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </form>
    </section>
  );
}
