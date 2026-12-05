"use client";

import { useActionState, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  FileText,
  User,
  X,
} from "lucide-react";
import { createFollowupAction } from "./actions";
import {
  MAX_FOLLOWUP_NOTE_LENGTH,
  validateFollowupInput,
  type AddFollowupActionState,
  type LeadRow,
} from "./types";

const INITIAL_STATE: AddFollowupActionState = {
  error: null,
  success: null,
  submissionId: 0,
};

interface AddFollowupFormProps {
  leads?: LeadRow[];
  fixedLeadId?: string;
  fixedLeadName?: string;
  defaultDueAt: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

/** Reusable form for scheduling an IST follow-up reminder via createFollowupAction. */
export function AddFollowupForm({
  leads = [],
  fixedLeadId,
  fixedLeadName,
  defaultDueAt,
  onSuccess,
  onCancel,
}: AddFollowupFormProps) {
  const [clientError, setClientError] = useState<string | null>(null);
  const [state, formAction, isPending] = useActionState(
    async (prev: AddFollowupActionState, formData: FormData) => {
      const result = await createFollowupAction(prev, formData);
      if (result.success && onSuccess) {
        onSuccess();
      }
      return result;
    },
    INITIAL_STATE
  );

  const visibleError = clientError ?? state.error;
  const hasSelectableLead = Boolean(fixedLeadId) || leads.length > 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const validation = validateFollowupInput(new FormData(event.currentTarget));
    if (!validation.ok) {
      event.preventDefault();
      setClientError(validation.error);
      return;
    }

    setClientError(null);
  }

  return (
    <form
      key={state.submissionId}
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      className="space-y-3 rounded-xl border border-sky-400/25 bg-slate-950/80 p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
          {fixedLeadName ? `New Reminder · ${fixedLeadName}` : "New Reminder"}
        </p>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel adding reminder"
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {visibleError && (
        <div
          id={`followup-error-${fixedLeadId ?? "panel"}`}
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-400/35 bg-red-500/10 p-2.5 text-xs text-red-200"
        >
          <AlertCircle
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-300"
            aria-hidden="true"
          />
          <span>{visibleError}</span>
        </div>
      )}

      {!visibleError && state.success && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border border-emerald-400/35 bg-emerald-500/10 p-2.5 text-xs text-emerald-200"
        >
          <CheckCircle2
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300"
            aria-hidden="true"
          />
          <span>{state.success}</span>
        </div>
      )}

      {fixedLeadId ? (
        <input type="hidden" name="leadId" value={fixedLeadId} />
      ) : (
        <div>
          <label
            htmlFor="followup-lead"
            className="block text-xs font-medium text-slate-200"
          >
            Lead <span aria-hidden="true" className="text-sky-300">*</span>
          </label>
          {leads.length === 0 ? (
            <p className="mt-1 rounded-lg border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs text-slate-300">
              No leads in this view. Add a lead or clear search to pick one.
            </p>
          ) : (
            <div className="relative mt-1">
              <User
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-300"
                aria-hidden="true"
              />
              <select
                id="followup-lead"
                name="leadId"
                defaultValue=""
                required
                aria-invalid={Boolean(visibleError)}
                aria-describedby={
                  visibleError
                    ? `followup-error-${fixedLeadId ?? "panel"}`
                    : undefined
                }
                onChange={() => {
                  if (clientError) setClientError(null);
                }}
                className="h-9 w-full cursor-pointer appearance-none rounded-lg border border-slate-700/80 bg-slate-900/90 pl-9 pr-8 text-xs text-slate-50 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
              >
                <option value="" disabled className="bg-slate-950 text-slate-300">
                  Select a lead...
                </option>
                {leads.map((lead) => (
                  <option
                    key={lead.id}
                    value={lead.id}
                    className="bg-slate-950 text-slate-50"
                  >
                    {lead.name} ({lead.phone})
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-300"
                aria-hidden="true"
              />
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`followup-due-${fixedLeadId ?? "panel"}`}
            className="block text-xs font-medium text-slate-200"
          >
            Due date &amp; time (IST){" "}
            <span aria-hidden="true" className="text-sky-300">
              *
            </span>
          </label>
          <div className="relative mt-1">
            <CalendarClock
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-300"
              aria-hidden="true"
            />
            <input
              id={`followup-due-${fixedLeadId ?? "panel"}`}
              name="dueAt"
              type="datetime-local"
              defaultValue={defaultDueAt}
              required
              aria-invalid={Boolean(visibleError)}
              aria-describedby={
                visibleError
                  ? `followup-error-${fixedLeadId ?? "panel"}`
                  : undefined
              }
              onChange={() => {
                if (clientError) setClientError(null);
              }}
              className="h-9 w-full rounded-lg border border-slate-700/80 bg-slate-900/90 pl-9 pr-3 text-xs text-slate-50 [color-scheme:dark] focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor={`followup-note-${fixedLeadId ?? "panel"}`}
            className="block text-xs font-medium text-slate-200"
          >
            Note{" "}
            <span className="font-normal text-slate-300">(optional)</span>
          </label>
          <div className="relative mt-1">
            <FileText
              className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-300"
              aria-hidden="true"
            />
            <input
              id={`followup-note-${fixedLeadId ?? "panel"}`}
              name="note"
              type="text"
              maxLength={MAX_FOLLOWUP_NOTE_LENGTH}
              aria-invalid={Boolean(visibleError)}
              aria-describedby={
                visibleError
                  ? `followup-error-${fixedLeadId ?? "panel"}`
                  : undefined
              }
              onChange={() => {
                if (clientError) setClientError(null);
              }}
              placeholder="Call to confirm trial slot..."
              className="h-9 w-full rounded-lg border border-slate-700/80 bg-slate-900/90 pl-9 pr-3 text-xs text-slate-50 placeholder:text-slate-400 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isPending}
            className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-slate-700/80 bg-slate-900 px-3 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isPending || !hasSelectableLead}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          {isPending ? "Saving..." : "Save Reminder"}
        </button>
      </div>
    </form>
  );
}
