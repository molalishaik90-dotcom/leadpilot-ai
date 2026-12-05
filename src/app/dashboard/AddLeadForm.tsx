"use client";

import { useActionState, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  FileText,
  Megaphone,
  Phone,
  Plus,
  User,
} from "lucide-react";
import { ActionButton } from "@/components/ui/ButtonLink";
import { addLeadAction } from "./actions";
import {
  LEAD_SOURCE_OPTIONS,
  MAX_LEAD_NAME_LENGTH,
  MAX_LEAD_NOTES_LENGTH,
  MAX_LEAD_PHONE_LENGTH,
  MIN_LEAD_PHONE_LENGTH,
  validateLeadInput,
  type AddLeadActionState,
} from "./types";

const INITIAL_STATE: AddLeadActionState = {
  error: null,
  success: null,
  submissionId: 0,
};

/** Client form for adding a new lead via addLeadAction with pending state. */
export function AddLeadForm() {
  const [state, formAction, isPending] = useActionState(
    addLeadAction,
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

  return (
    <section className="glass-panel rounded-2xl p-6">
      <div className="border-b border-slate-800/80 pb-4">
        <h2 className="font-display text-lg font-bold tracking-tight text-slate-50">
          Add lead
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Capture a new enquiry. New leads start with status &ldquo;New&rdquo;.
        </p>
      </div>

      {visibleError && (
        <div
          id="add-lead-error"
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-400/35 bg-red-500/10 p-3 text-sm text-red-200"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-red-300"
            aria-hidden="true"
          />
          <span>{visibleError}</span>
        </div>
      )}

      {!visibleError && state.success && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3 text-sm text-emerald-200"
        >
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
            aria-hidden="true"
          />
          <span>{state.success}</span>
        </div>
      )}

      <form
        key={state.submissionId}
        action={formAction}
        onSubmit={handleSubmit}
        noValidate
        className="mt-5 space-y-4"
      >
        <div>
          <label
            htmlFor="lead-name"
            className="block text-sm font-medium text-slate-200"
          >
            Name <span aria-hidden="true" className="text-sky-300">*</span>
          </label>
          <div className="relative mt-1.5">
            <User
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
              aria-hidden="true"
            />
            <input
              id="lead-name"
              name="name"
              type="text"
              required
              maxLength={MAX_LEAD_NAME_LENGTH}
              aria-invalid={Boolean(visibleError)}
              aria-describedby={visibleError ? "add-lead-error" : undefined}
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
            htmlFor="lead-phone"
            className="block text-sm font-medium text-slate-200"
          >
            Phone <span aria-hidden="true" className="text-sky-300">*</span>
          </label>
          <div className="relative mt-1.5">
            <Phone
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
              aria-hidden="true"
            />
            <input
              id="lead-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              required
              minLength={MIN_LEAD_PHONE_LENGTH}
              maxLength={MAX_LEAD_PHONE_LENGTH}
              aria-invalid={Boolean(visibleError)}
              aria-describedby={visibleError ? "add-lead-error" : undefined}
              onChange={() => {
                if (clientError) setClientError(null);
              }}
              placeholder="e.g. +91 98765 43210"
              className="h-11 w-full rounded-xl border border-slate-700/80 bg-slate-950/75 pl-10 pr-4 text-sm text-slate-50 placeholder:text-slate-400 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="lead-source"
            className="block text-sm font-medium text-slate-200"
          >
            Source <span aria-hidden="true" className="text-sky-300">*</span>
          </label>
          <div className="relative mt-1.5">
            <Megaphone
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
              aria-hidden="true"
            />
            <select
              id="lead-source"
              name="source"
              defaultValue="walk_in"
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
            htmlFor="lead-notes"
            className="block text-sm font-medium text-slate-200"
          >
            Notes{" "}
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
              id="lead-notes"
              name="notes"
              rows={3}
              maxLength={MAX_LEAD_NOTES_LENGTH}
              aria-invalid={Boolean(visibleError)}
              aria-describedby={visibleError ? "add-lead-error" : undefined}
              onChange={() => {
                if (clientError) setClientError(null);
              }}
              placeholder="Interested in morning strength sessions..."
              className="w-full resize-y rounded-xl border border-slate-700/80 bg-slate-950/75 py-2.5 pl-10 pr-4 text-sm text-slate-50 placeholder:text-slate-400 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
            />
          </div>
        </div>

        <ActionButton
          type="submit"
          variant="primary"
          disabled={isPending}
          className="w-full"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {isPending ? "Adding lead..." : "Add Lead"}
        </ActionButton>
      </form>
    </section>
  );
}
