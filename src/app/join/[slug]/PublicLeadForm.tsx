"use client";

import Link from "next/link";
import { useActionState, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Dumbbell,
  FileText,
  Megaphone,
  Phone,
  Send,
  User,
} from "lucide-react";
import { ConsentPreferencesButton } from "@/components/consent/ConsentPreferencesButton";
import { ActionButton } from "@/components/ui/ButtonLink";
import { Badge } from "@/components/ui/Badge";
import {
  LEAD_SOURCE_OPTIONS,
  MAX_LEAD_NAME_LENGTH,
  MAX_LEAD_NOTES_LENGTH,
  MAX_LEAD_PHONE_LENGTH,
  MIN_LEAD_PHONE_LENGTH,
  validateLeadInput,
} from "@/app/dashboard/types";
import {
  submitPublicLeadAction,
  type PublicLeadActionState,
} from "./actions";

const INITIAL_STATE: PublicLeadActionState = {
  error: null,
  success: false,
};

interface PublicLeadFormProps {
  slug: string;
  gymName: string;
}

/** Public mobile-friendly gym enquiry form submitting via submitPublicLeadAction. */
export function PublicLeadForm({ slug, gymName }: PublicLeadFormProps) {
  const [state, formAction, isPending] = useActionState(
    submitPublicLeadAction,
    INITIAL_STATE
  );
  const [dpdpConsent, setDpdpConsent] = useState(false);
  const [clientError, setClientError] = useState<string | null>(null);

  const visibleError = clientError ?? state.error;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);
    const validation = validateLeadInput(formData);
    if (!validation.ok) {
      event.preventDefault();
      setClientError(validation.error);
      return;
    }

    if (!dpdpConsent) {
      event.preventDefault();
      setClientError(
        "Please tick the consent checkbox so the gym can contact you about your trial enquiry."
      );
      return;
    }

    setClientError(null);
  }

  if (state.success) {
    return (
      <section className="glass-panel rounded-2xl p-6 text-center sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-300">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <Badge variant="emerald" className="mt-4">
          Enquiry Received
        </Badge>
        <h1 className="font-display mt-3 text-2xl font-bold tracking-tight text-slate-50">
          You&apos;re on the list!
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-200">
          Thanks!{" "}
          <span className="font-semibold text-sky-300">{gymName}</span> will
          reach out on WhatsApp shortly. You can review withdrawal and erasure
          options anytime in our{" "}
          <Link
            href="/privacy"
            className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
          >
            Privacy Policy
          </Link>
          .
        </p>
        <div className="mt-4 flex justify-center">
          <ConsentPreferencesButton className="text-xs" />
        </div>
      </section>
    );
  }

  return (
    <section className="glass-panel rounded-2xl p-6 sm:p-8">
      <div className="text-center">
        <Badge variant="accent" className="mb-3">
          <Dumbbell className="h-3.5 w-3.5" aria-hidden="true" />
          Free Trial &amp; Enquiry
        </Badge>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
          Book a Free Trial at {gymName}
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Share your details below and our team will message you on WhatsApp to
          schedule your visit.
        </p>
      </div>

      {visibleError && (
        <div
          id="public-lead-error"
          role="alert"
          aria-live="polite"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-400/35 bg-red-500/10 p-3.5 text-sm text-red-200"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-red-300"
            aria-hidden="true"
          />
          <span>{visibleError}</span>
        </div>
      )}

      <form
        action={formAction}
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 space-y-4"
      >
        <input type="hidden" name="slug" value={slug} />
        {/* Off-screen honeypot field to silently trap automated spam bots without affecting real visitors or screen readers. */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed -left-[9999px] -top-[9999px] h-0 w-0 overflow-hidden opacity-0"
        >
          <label htmlFor="public-lead-company-fax">Company Fax</label>
          <input
            id="public-lead-company-fax"
            name="company_fax"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            defaultValue=""
          />
        </div>

        <div>
          <label
            htmlFor="public-lead-name"
            className="block text-sm font-medium text-slate-200"
          >
            Full Name <span aria-hidden="true" className="text-sky-300">*</span>
          </label>
          <div className="relative mt-1.5">
            <User
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
              aria-hidden="true"
            />
            <input
              id="public-lead-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              maxLength={MAX_LEAD_NAME_LENGTH}
              aria-invalid={Boolean(visibleError)}
              aria-describedby={visibleError ? "public-lead-error" : undefined}
              onChange={() => {
                if (clientError) setClientError(null);
              }}
              placeholder="e.g. Aarav Mehta"
              className="h-11 w-full rounded-xl border border-slate-700/80 bg-slate-950/75 pl-10 pr-4 text-sm text-slate-50 placeholder:text-slate-400 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="public-lead-phone"
            className="block text-sm font-medium text-slate-200"
          >
            WhatsApp / Phone Number{" "}
            <span aria-hidden="true" className="text-sky-300">
              *
            </span>
          </label>
          <div className="relative mt-1.5">
            <Phone
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
              aria-hidden="true"
            />
            <input
              id="public-lead-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              minLength={MIN_LEAD_PHONE_LENGTH}
              maxLength={MAX_LEAD_PHONE_LENGTH}
              aria-invalid={Boolean(visibleError)}
              aria-describedby={
                visibleError
                  ? "public-lead-phone-hint public-lead-error"
                  : "public-lead-phone-hint"
              }
              onChange={() => {
                if (clientError) setClientError(null);
              }}
              placeholder="e.g. +91 98765 43210"
              className="h-11 w-full rounded-xl border border-slate-700/80 bg-slate-950/75 pl-10 pr-4 text-sm text-slate-50 placeholder:text-slate-400 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
            />
          </div>
          <p
            id="public-lead-phone-hint"
            className="mt-1 text-xs text-slate-300"
          >
            Enter 7–15 digits (used only by {gymName} to follow up on your trial).
          </p>
        </div>

        <div>
          <label
            htmlFor="public-lead-source"
            className="block text-sm font-medium text-slate-200"
          >
            How did you hear about us?{" "}
            <span aria-hidden="true" className="text-sky-300">
              *
            </span>
          </label>
          <div className="relative mt-1.5">
            <Megaphone
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
              aria-hidden="true"
            />
            <select
              id="public-lead-source"
              name="source"
              defaultValue="instagram"
              required
              className="h-11 w-full cursor-pointer appearance-none rounded-xl border border-slate-700/80 bg-slate-950/75 pl-10 pr-10 text-sm text-slate-50 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
            >
              {LEAD_SOURCE_OPTIONS.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  className="bg-slate-950 text-slate-50"
                >
                  {option.label}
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
            htmlFor="public-lead-notes"
            className="block text-sm font-medium text-slate-200"
          >
            Fitness Goal / Notes{" "}
            <span className="text-xs font-normal text-slate-300">
              (optional)
            </span>
          </label>
          <div className="relative mt-1.5">
            <FileText
              className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-300"
              aria-hidden="true"
            />
            <textarea
              id="public-lead-notes"
              name="notes"
              rows={3}
              maxLength={MAX_LEAD_NOTES_LENGTH}
              aria-invalid={Boolean(visibleError)}
              aria-describedby={visibleError ? "public-lead-error" : undefined}
              onChange={() => {
                if (clientError) setClientError(null);
              }}
              placeholder="e.g. Fat loss, evening strength training, preferred timing..."
              className="w-full resize-y rounded-xl border border-slate-700/80 bg-slate-950/75 py-2.5 pl-10 pr-4 text-sm text-slate-50 placeholder:text-slate-400 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-700/80 bg-slate-950/60 p-3.5">
          <div className="flex items-start gap-3">
            <input
              id="public-lead-dpdp-consent"
              name="dpdpConsent"
              type="checkbox"
              value="accepted"
              checked={dpdpConsent}
              onChange={(event) => {
                setDpdpConsent(event.target.checked);
                if (clientError) setClientError(null);
              }}
              required
              aria-invalid={Boolean(visibleError)}
              aria-describedby={visibleError ? "public-lead-error" : undefined}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-600 bg-slate-900 accent-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            />
            <label
              htmlFor="public-lead-dpdp-consent"
              className="cursor-pointer text-xs leading-relaxed text-slate-200"
            >
              I agree to share my name, phone number, and fitness enquiry notes
              so <span className="font-semibold text-slate-100">{gymName}</span>{" "}
              can contact me via WhatsApp or phone regarding this trial
              enquiry, and acknowledge the{" "}
              <Link
                href="/privacy"
                className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 transition-colors hover:text-sky-200"
              >
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link
                href="/terms"
                className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 transition-colors hover:text-sky-200"
              >
                Terms &amp; Conditions
              </Link>{" "}
              (if under 18, submitted with parent or lawful guardian permission).{" "}
              <span aria-hidden="true" className="text-sky-300">
                *
              </span>
            </label>
          </div>
        </div>

        <ActionButton
          type="submit"
          variant="primary"
          disabled={isPending}
          className="w-full"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {isPending ? "Sending enquiry..." : "Request Free Trial"}
        </ActionButton>

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-xs text-slate-300">
          <Link
            href="/privacy"
            className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 transition-colors hover:text-sky-200"
          >
            Privacy Policy
          </Link>
          <span aria-hidden="true">·</span>
          <Link
            href="/terms"
            className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 transition-colors hover:text-sky-200"
          >
            Terms &amp; Conditions
          </Link>
          <span aria-hidden="true">·</span>
          <Link
            href="/cookies"
            className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 transition-colors hover:text-sky-200"
          >
            Cookie Policy
          </Link>
          <span aria-hidden="true">·</span>
          <ConsentPreferencesButton className="text-xs" />
        </div>
      </form>
    </section>
  );
}
