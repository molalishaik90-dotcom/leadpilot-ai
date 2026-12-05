"use client";

import { useRouter } from "next/navigation";
import {
  useActionState,
  useOptimistic,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import {
  AlertCircle,
  BellPlus,
  Check,
  ChevronDown,
  Inbox,
  Pencil,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge";
import { ActionButton } from "@/components/ui/ButtonLink";
import {
  deleteLeadAction,
  updateLeadAction,
  updateLeadStatusAction,
} from "./actions";
import { AddFollowupForm } from "./AddFollowupForm";
import { AiFollowupGenerator } from "./AiFollowupGenerator";
import {
  LEAD_SOURCE_OPTIONS,
  LEAD_STATUS_OPTIONS,
  MAX_LEAD_NAME_LENGTH,
  MAX_LEAD_NOTES_LENGTH,
  MAX_LEAD_PHONE_LENGTH,
  MAX_SEARCH_QUERY_LENGTH,
  MIN_LEAD_PHONE_LENGTH,
  getDefaultIstDateTimeLocal,
  sanitizeSearchQuery,
  validateLeadInput,
  type AiUsageSummary,
  type EditLeadActionState,
  type LeadRow,
} from "./types";

const SOURCE_LABELS: Record<string, string> = Object.fromEntries(
  LEAD_SOURCE_OPTIONS.map((option) => [option.value, option.label])
);

const STATUS_STYLE: Record<string, string> = {
  new: "border-sky-400/35 bg-sky-400/10 text-sky-200",
  contacted: "border-indigo-400/35 bg-indigo-400/10 text-indigo-200",
  trial_booked: "border-amber-400/35 bg-amber-400/10 text-amber-200",
  joined: "border-emerald-400/35 bg-emerald-400/10 text-emerald-200",
  lost: "border-slate-600/80 bg-slate-800/80 text-slate-300",
};

const DATE_FORMATTER = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatCreatedDate(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return "—";
  }
  return DATE_FORMATTER.format(parsed);
}

interface EditLeadPanelProps {
  lead: LeadRow;
  onClose: () => void;
}

function EditLeadPanel({ lead, onClose }: EditLeadPanelProps) {
  const [clientError, setClientError] = useState<string | null>(null);
  const [state, formAction, isPending] = useActionState(
    async (prev: EditLeadActionState, formData: FormData) => {
      const result = await updateLeadAction(prev, formData);
      if (result.success) {
        onClose();
      }
      return result;
    },
    { error: null, success: false }
  );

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
    <form
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      className="mt-4 space-y-3 rounded-xl border border-sky-400/25 bg-slate-950/80 p-4"
    >
      <input type="hidden" name="leadId" value={lead.id} />

      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
          Edit Lead
        </p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cancel editing lead"
          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {visibleError && (
        <div
          id={`edit-lead-error-${lead.id}`}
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label
            htmlFor={`edit-name-${lead.id}`}
            className="block text-xs font-medium text-slate-200"
          >
            Name <span aria-hidden="true" className="text-sky-300">*</span>
          </label>
          <input
            id={`edit-name-${lead.id}`}
            name="name"
            type="text"
            required
            maxLength={MAX_LEAD_NAME_LENGTH}
            defaultValue={lead.name}
            aria-invalid={Boolean(visibleError)}
            aria-describedby={
              visibleError ? `edit-lead-error-${lead.id}` : undefined
            }
            onChange={() => {
              if (clientError) setClientError(null);
            }}
            className="mt-1 h-9 w-full rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 text-xs text-slate-50 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
          />
        </div>

        <div>
          <label
            htmlFor={`edit-phone-${lead.id}`}
            className="block text-xs font-medium text-slate-200"
          >
            Phone <span aria-hidden="true" className="text-sky-300">*</span>
          </label>
          <input
            id={`edit-phone-${lead.id}`}
            name="phone"
            type="tel"
            inputMode="tel"
            required
            minLength={MIN_LEAD_PHONE_LENGTH}
            maxLength={MAX_LEAD_PHONE_LENGTH}
            defaultValue={lead.phone}
            aria-invalid={Boolean(visibleError)}
            aria-describedby={
              visibleError ? `edit-lead-error-${lead.id}` : undefined
            }
            onChange={() => {
              if (clientError) setClientError(null);
            }}
            className="mt-1 h-9 w-full rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 text-xs text-slate-50 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
          />
        </div>

        <div>
          <label
            htmlFor={`edit-source-${lead.id}`}
            className="block text-xs font-medium text-slate-200"
          >
            Source <span aria-hidden="true" className="text-sky-300">*</span>
          </label>
          <div className="relative mt-1">
            <select
              id={`edit-source-${lead.id}`}
              name="source"
              defaultValue={lead.source}
              required
              className="h-9 w-full cursor-pointer appearance-none rounded-lg border border-slate-700/80 bg-slate-900/90 pl-3 pr-8 text-xs text-slate-50 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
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
              className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-300"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      <div>
        <label
          htmlFor={`edit-notes-${lead.id}`}
          className="block text-xs font-medium text-slate-200"
        >
          Notes
        </label>
        <textarea
          id={`edit-notes-${lead.id}`}
          name="notes"
          rows={2}
          maxLength={MAX_LEAD_NOTES_LENGTH}
          defaultValue={lead.notes ?? ""}
          aria-invalid={Boolean(visibleError)}
          aria-describedby={
            visibleError ? `edit-lead-error-${lead.id}` : undefined
          }
          onChange={() => {
            if (clientError) setClientError(null);
          }}
          className="mt-1 w-full resize-y rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs text-slate-50 placeholder:text-slate-400 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          disabled={isPending}
          className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-slate-700/80 bg-slate-900 px-3 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500 disabled:opacity-50"
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          {isPending ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}

interface LeadItemRowProps {
  lead: LeadRow;
  gymName?: string | null;
  defaultDueAt: string;
  initialAiUsage?: AiUsageSummary;
  isEditing: boolean;
  isAddingReminder: boolean;
  isDraftingAi: boolean;
  isConfirmingDelete: boolean;
  onStartEdit: () => void;
  onCancelEdit: () => void;
  onStartReminder: () => void;
  onCancelReminder: () => void;
  onStartAiDraft: () => void;
  onCancelAiDraft: () => void;
  onRequestDelete: () => void;
  onCancelDelete: () => void;
  onRowError: (message: string | null) => void;
}

function LeadItemRow({
  lead,
  gymName,
  defaultDueAt,
  initialAiUsage,
  isEditing,
  isAddingReminder,
  isDraftingAi,
  isConfirmingDelete,
  onStartEdit,
  onCancelEdit,
  onStartReminder,
  onCancelReminder,
  onStartAiDraft,
  onCancelAiDraft,
  onRequestDelete,
  onCancelDelete,
  onRowError,
}: LeadItemRowProps) {
  const [isUpdatingStatus, startStatusTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(lead.status);

  const statusSelectClass =
    STATUS_STYLE[optimisticStatus] ??
    "border-slate-700/80 bg-slate-800/80 text-slate-200";
  const sourceLabel = SOURCE_LABELS[lead.source] ?? lead.source;

  function handleStatusChange(nextStatus: string) {
    onRowError(null);
    startStatusTransition(async () => {
      setOptimisticStatus(nextStatus);
      const result = await updateLeadStatusAction(lead.id, nextStatus);
      if (!result.ok) {
        onRowError(result.error ?? "Unable to update lead status.");
      }
    });
  }

  function handleConfirmDelete() {
    onRowError(null);
    startDeleteTransition(async () => {
      const result = await deleteLeadAction(lead.id);
      if (!result.ok) {
        onRowError(result.error ?? "Unable to delete lead.");
      } else {
        onCancelDelete();
      }
    });
  }

  return (
    <div className="px-4 py-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <p className="truncate text-sm font-semibold text-slate-100">
              {lead.name}
            </p>
            <span className="font-mono text-xs text-sky-300">{lead.phone}</span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {sourceLabel} · {formatCreatedDate(lead.created_at)}
          </p>
          {lead.notes && (
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-300">
              {lead.notes}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <div className="relative">
            <label htmlFor={`status-${lead.id}`} className="sr-only">
              Lead status for {lead.name}
            </label>
            <select
              id={`status-${lead.id}`}
              value={optimisticStatus}
              disabled={isUpdatingStatus || isDeleting}
              onChange={(event) => handleStatusChange(event.target.value)}
              className={cn(
                "h-9 cursor-pointer appearance-none rounded-full border pl-3 pr-7 text-xs font-medium transition-colors focus:outline-2 focus:outline-sky-400 disabled:opacity-60",
                statusSelectClass
              )}
            >
              {LEAD_STATUS_OPTIONS.map((option) => (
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
              className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 opacity-80"
              aria-hidden="true"
            />
          </div>

          {!isConfirmingDelete ? (
            <>
              <button
                type="button"
                onClick={isDraftingAi ? onCancelAiDraft : onStartAiDraft}
                disabled={isDeleting}
                aria-label={`Draft AI follow-up message for ${lead.name}`}
                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-sky-400/30 bg-sky-500/10 px-2.5 text-xs font-medium text-sky-200 transition-colors hover:border-sky-400/50 hover:bg-sky-500/20 hover:text-white disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                AI Draft
              </button>
              <button
                type="button"
                onClick={isAddingReminder ? onCancelReminder : onStartReminder}
                disabled={isDeleting}
                aria-label={`Add reminder for ${lead.name}`}
                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900/75 px-2.5 text-xs font-medium text-sky-200 transition-colors hover:border-sky-400/40 hover:text-white disabled:opacity-50"
              >
                <BellPlus className="h-3.5 w-3.5" aria-hidden="true" />
                Remind
              </button>
              <button
                type="button"
                onClick={isEditing ? onCancelEdit : onStartEdit}
                disabled={isDeleting}
                aria-label={`Edit ${lead.name}`}
                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900/75 px-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/40 hover:text-white disabled:opacity-50"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit
              </button>
              <button
                type="button"
                onClick={onRequestDelete}
                disabled={isDeleting}
                aria-label={`Delete ${lead.name}`}
                className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900/75 px-2.5 text-xs font-medium text-slate-300 transition-colors hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-200 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Delete
              </button>
            </>
          ) : (
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-red-400/35 bg-red-500/10 px-2.5 py-1">
              <span className="text-xs font-medium text-red-200">
                Are you sure?
              </span>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="inline-flex h-7 cursor-pointer items-center rounded-md bg-red-600 px-2 text-xs font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Confirm"}
              </button>
              <button
                type="button"
                onClick={onCancelDelete}
                disabled={isDeleting}
                className="inline-flex h-7 cursor-pointer items-center rounded-md border border-slate-700 bg-slate-900 px-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 disabled:opacity-60"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {isDraftingAi && (
        <AiFollowupGenerator
          fixedLead={lead}
          gymName={gymName}
          initialUsage={initialAiUsage}
          onClose={onCancelAiDraft}
        />
      )}

      {isAddingReminder && (
        <div className="mt-4">
          <AddFollowupForm
            fixedLeadId={lead.id}
            fixedLeadName={lead.name}
            defaultDueAt={defaultDueAt}
            onSuccess={onCancelReminder}
            onCancel={onCancelReminder}
          />
        </div>
      )}

      {isEditing && <EditLeadPanel lead={lead} onClose={onCancelEdit} />}
    </div>
  );
}

interface LeadsListProps {
  leads: LeadRow[];
  gymName?: string | null;
  hasError: boolean;
  searchQuery: string;
  defaultDueAt: string;
  initialAiUsage?: AiUsageSummary;
}

/** Interactive organization leads list supporting search, status updates, edit, delete, and reminders. */
export function LeadsList({
  leads,
  gymName,
  hasError,
  searchQuery,
  defaultDueAt,
  initialAiUsage,
}: LeadsListProps) {
  const router = useRouter();
  const [editingLeadId, setEditingLeadId] = useState<string | null>(null);
  const [reminderLeadId, setReminderLeadId] = useState<string | null>(null);
  const [aiDraftLeadId, setAiDraftLeadId] = useState<string | null>(null);
  const [reminderDefaultDueAt, setReminderDefaultDueAt] =
    useState(defaultDueAt);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const cleaned = sanitizeSearchQuery(formData.get("q"));
    router.push(
      cleaned ? `/dashboard?q=${encodeURIComponent(cleaned)}` : "/dashboard"
    );
  }

  function handleClearSearch() {
    router.push("/dashboard");
  }

  return (
    <section className="glass-panel rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-slate-50">
            Leads
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Newest enquiries for your organization (up to 100).
          </p>
        </div>
        <Badge variant="neutral">
          {leads.length} {leads.length === 1 ? "lead" : "leads"}
        </Badge>
      </div>

      <form
        key={searchQuery}
        onSubmit={handleSearchSubmit}
        className="mt-4 flex flex-col gap-2 sm:flex-row"
      >
        <div className="relative flex-1">
          <label htmlFor="leads-search-input" className="sr-only">
            Search leads by name or phone
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
            aria-hidden="true"
          />
          <input
            id="leads-search-input"
            type="search"
            name="q"
            maxLength={MAX_SEARCH_QUERY_LENGTH}
            defaultValue={searchQuery}
            placeholder="Search by name or phone..."
            className="h-10 w-full rounded-xl border border-slate-700/80 bg-slate-950/75 pl-10 pr-4 text-sm text-slate-50 placeholder:text-slate-400 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
          />
        </div>
        <div className="flex gap-2">
          <ActionButton
            type="submit"
            variant="secondary"
            className="min-h-10 flex-1 px-4 py-2 sm:flex-none"
          >
            Search
          </ActionButton>
          {searchQuery && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-xl border border-slate-700/80 bg-slate-900/70 px-3 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          )}
        </div>
      </form>

      {rowError && (
        <div
          role="alert"
          className="mt-4 flex items-start justify-between gap-2.5 rounded-xl border border-red-400/35 bg-red-500/10 p-3 text-xs text-red-200"
        >
          <div className="flex items-start gap-2">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-red-300"
              aria-hidden="true"
            />
            <span>{rowError}</span>
          </div>
          <button
            type="button"
            onClick={() => setRowError(null)}
            aria-label="Dismiss error"
            className="cursor-pointer rounded p-0.5 text-red-300 hover:text-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {hasError ? (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-400/35 bg-red-500/10 p-4 text-sm text-red-200"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-red-300"
            aria-hidden="true"
          />
          <span>Unable to load leads right now. Please refresh the page.</span>
        </div>
      ) : leads.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-slate-950/50 px-6 py-12 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/10 text-sky-300">
            <Inbox className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-4 text-sm font-medium text-slate-200">
            {searchQuery
              ? `No leads found matching "${searchQuery}".`
              : "No leads yet. Add your first lead."}
          </p>
          {searchQuery && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="mt-3 cursor-pointer text-xs font-semibold text-sky-300 hover:text-sky-200"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        <div className="mt-5 overflow-hidden rounded-xl border border-slate-800/90 bg-slate-950/60">
          <div className="divide-y divide-slate-800/70">
            {leads.map((lead) => (
              <LeadItemRow
                key={lead.id}
                lead={lead}
                gymName={gymName}
                defaultDueAt={reminderDefaultDueAt}
                initialAiUsage={initialAiUsage}
                isEditing={editingLeadId === lead.id}
                isAddingReminder={reminderLeadId === lead.id}
                isDraftingAi={aiDraftLeadId === lead.id}
                isConfirmingDelete={confirmDeleteId === lead.id}
                onStartEdit={() => {
                  setConfirmDeleteId(null);
                  setReminderLeadId(null);
                  setAiDraftLeadId(null);
                  setRowError(null);
                  setEditingLeadId(lead.id);
                }}
                onCancelEdit={() => setEditingLeadId(null)}
                onStartReminder={() => {
                  setConfirmDeleteId(null);
                  setEditingLeadId(null);
                  setAiDraftLeadId(null);
                  setRowError(null);
                  setReminderDefaultDueAt(getDefaultIstDateTimeLocal());
                  setReminderLeadId(lead.id);
                }}
                onCancelReminder={() => setReminderLeadId(null)}
                onStartAiDraft={() => {
                  setConfirmDeleteId(null);
                  setEditingLeadId(null);
                  setReminderLeadId(null);
                  setRowError(null);
                  setAiDraftLeadId(lead.id);
                }}
                onCancelAiDraft={() => setAiDraftLeadId(null)}
                onRequestDelete={() => {
                  setEditingLeadId(null);
                  setReminderLeadId(null);
                  setAiDraftLeadId(null);
                  setRowError(null);
                  setConfirmDeleteId(lead.id);
                }}
                onCancelDelete={() => setConfirmDeleteId(null)}
                onRowError={setRowError}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
