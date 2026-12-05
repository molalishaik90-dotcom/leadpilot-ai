"use client";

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
  const [clientError, setClientError] = useState<string | null>(null);

  const visibleError = clientError ?? state.error;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const validation = validateLeadInput(new FormData(event.currentTarget));
    if (!validation.ok) {
      event.preventDefault();
      setClientError(validation.error);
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
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          Thanks!{" "}
          <span className="font-semibold text-sky-300">{gymName}</span> will
          reach out on WhatsApp shortly.
        </p>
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
          role="alert"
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

        <div>
          <label
            htmlFor="public-lead-name"
            className="block text-sm font-medium text-slate-200"
          >
            Full Name
          </label>
          <div className="relative mt-1.5">
            <User
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="public-lead-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              maxLength={MAX_LEAD_NAME_LENGTH}
              onChange={() => {
                if (clientError) setClientError(null);
              }}
              placeholder="e.g. Aarav Mehta"
              className="h-11 w-full rounded-xl border border-slate-700/80 bg-slate-950/75 pl-10 pr-4 text-sm text-slate-50 placeholder:text-slate-500 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="public-lead-phone"
            className="block text-sm font-medium text-slate-200"
          >
            WhatsApp / Phone Number
          </label>
          <div className="relative mt-1.5">
            <Phone
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="public-lead-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              required
              minLength={MIN_LEAD_PHONE_LENGTH}
              maxLength={MAX_LEAD_PHONE_LENGTH}
              onChange={() => {
                if (clientError) setClientError(null);
              }}
              placeholder="e.g. +91 98765 43210"
              className="h-11 w-full rounded-xl border border-slate-700/80 bg-slate-950/75 pl-10 pr-4 text-sm text-slate-50 placeholder:text-slate-500 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="public-lead-source"
            className="block text-sm font-medium text-slate-200"
          >
            How did you hear about us?
          </label>
          <div className="relative mt-1.5">
            <Megaphone
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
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
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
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
            <span className="text-xs font-normal text-slate-400">
              (optional)
            </span>
          </label>
          <div className="relative mt-1.5">
            <FileText
              className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <textarea
              id="public-lead-notes"
              name="notes"
              rows={3}
              maxLength={MAX_LEAD_NOTES_LENGTH}
              onChange={() => {
                if (clientError) setClientError(null);
              }}
              placeholder="e.g. Fat loss, evening strength training, preferred timing..."
              className="w-full resize-y rounded-xl border border-slate-700/80 bg-slate-950/75 py-2.5 pl-10 pr-4 text-sm text-slate-50 placeholder:text-slate-500 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
            />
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
      </form>
    </section>
  );
}
