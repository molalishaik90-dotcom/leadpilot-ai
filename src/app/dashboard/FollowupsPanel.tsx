"use client";

import { useRouter } from "next/navigation";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import {
  AlertCircle,
  BellRing,
  CalendarClock,
  Check,
  CheckCircle2,
  FileText,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge";
import { ActionButton } from "@/components/ui/ButtonLink";
import {
  completeFollowupAction,
  deleteFollowupAction,
  updateFollowupAction,
} from "./actions";
import { AddFollowupForm } from "./AddFollowupForm";
import {
  MAX_FOLLOWUP_NOTE_LENGTH,
  formatIstDateTime,
  formatIstDateTimeLocal,
  getDefaultIstDateTimeLocal,
  getKolkataDayBoundsUtc,
  validateFollowupScheduleInput,
  type EditFollowupActionState,
  type FollowupRow,
  type LeadRow,
} from "./types";

type ReminderBucketVariant = "overdue" | "today" | "upcoming";
type PendingRowAction = { id: string; kind: "complete" | "delete" } | null;

const BUCKET_BADGE_META: Record<
  ReminderBucketVariant,
  { label: string; className: string }
> = {
  overdue: {
    label: "Overdue",
    className: "border-amber-400/35 bg-amber-500/10 text-amber-200",
  },
  today: {
    label: "Due Today",
    className: "border-sky-400/35 bg-sky-500/10 text-sky-200",
  },
  upcoming: {
    label: "Upcoming",
    className: "border-slate-700/80 bg-slate-800/80 text-slate-300",
  },
};

interface EditFollowupPanelProps {
  item: FollowupRow;
  onClose: () => void;
}

function EditFollowupPanel({ item, onClose }: EditFollowupPanelProps) {
  const [clientError, setClientError] = useState<string | null>(null);
  const [state, formAction, isPending] = useActionState(
    async (prev: EditFollowupActionState, formData: FormData) => {
      const result = await updateFollowupAction(prev, formData);
      if (result.success) {
        onClose();
      }
      return result;
    },
    { error: null, success: false }
  );

  const visibleError = clientError ?? state.error;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const validation = validateFollowupScheduleInput(
      new FormData(event.currentTarget)
    );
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
      className="mt-3 space-y-3 rounded-xl border border-sky-400/25 bg-slate-950/85 p-4"
    >
      <input type="hidden" name="followupId" value={item.id} />

      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
          Edit Reminder · {item.lead?.name ?? "Lead"}
        </p>
        <button
          type="button"
          onClick={onClose}
          disabled={isPending}
          aria-label="Cancel editing reminder"
          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100 disabled:opacity-50"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {visibleError && (
        <div
          id={`edit-followup-error-${item.id}`}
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`edit-followup-due-${item.id}`}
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
              id={`edit-followup-due-${item.id}`}
              name="dueAt"
              type="datetime-local"
              defaultValue={formatIstDateTimeLocal(item.due_at)}
              required
              aria-invalid={Boolean(visibleError)}
              aria-describedby={
                visibleError ? `edit-followup-error-${item.id}` : undefined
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
            htmlFor={`edit-followup-note-${item.id}`}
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
              id={`edit-followup-note-${item.id}`}
              name="note"
              type="text"
              maxLength={MAX_FOLLOWUP_NOTE_LENGTH}
              defaultValue={item.note ?? ""}
              aria-invalid={Boolean(visibleError)}
              aria-describedby={
                visibleError ? `edit-followup-error-${item.id}` : undefined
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
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          {isPending ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}

interface ReminderListGroupProps {
  title: string;
  emptyText: string;
  items: FollowupRow[];
  variant: ReminderBucketVariant;
  editingId: string | null;
  confirmDeleteId: string | null;
  pendingAction: PendingRowAction;
  isPending: boolean;
  onComplete: (followupId: string) => void;
  onStartEdit: (followupId: string) => void;
  onCancelEdit: () => void;
  onRequestDelete: (followupId: string) => void;
  onCancelDelete: () => void;
  onConfirmDelete: (followupId: string) => void;
}

function ReminderListGroup({
  title,
  emptyText,
  items,
  variant,
  editingId,
  confirmDeleteId,
  pendingAction,
  isPending,
  onComplete,
  onStartEdit,
  onCancelEdit,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}: ReminderListGroupProps) {
  const badgeMeta = BUCKET_BADGE_META[variant];

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          {title}
        </h3>
        <span className="font-mono text-xs text-slate-400">{items.length}</span>
      </div>

      {items.length === 0 ? (
        <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-dashed border-slate-800 bg-slate-950/45 px-4 py-3 text-xs text-slate-400">
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-emerald-400/80"
            aria-hidden="true"
          />
          <span>{emptyText}</span>
        </div>
      ) : (
        <div className="mt-2.5 overflow-hidden rounded-xl border border-slate-800/90 bg-slate-950/60">
          <div className="divide-y divide-slate-800/70">
            {items.map((item) => {
              const isCompletingThis =
                isPending &&
                pendingAction?.id === item.id &&
                pendingAction.kind === "complete";
              const isDeletingThis =
                isPending &&
                pendingAction?.id === item.id &&
                pendingAction.kind === "delete";
              const isEditingThis = editingId === item.id;
              const isConfirmingThisDelete = confirmDeleteId === item.id;
              const leadLabel = item.lead?.name ?? "lead";

              return (
                <div key={item.id} className="px-4 py-3.5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium",
                            badgeMeta.className
                          )}
                        >
                          {badgeMeta.label}
                        </span>
                        <p className="truncate text-sm font-semibold text-slate-100">
                          {item.lead?.name ?? "Lead"}
                        </p>
                        {item.lead?.phone && (
                          <span className="font-mono text-xs text-sky-300">
                            {item.lead.phone}
                          </span>
                        )}
                      </div>

                      <p className="mt-1.5 flex items-center gap-1.5 font-mono text-xs text-slate-400">
                        <CalendarClock
                          className="h-3.5 w-3.5 shrink-0 text-slate-400"
                          aria-hidden="true"
                        />
                        <span>{formatIstDateTime(item.due_at)} IST</span>
                      </p>

                      {item.note && (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-300">
                          {item.note}
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      {!isConfirmingThisDelete ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onComplete(item.id)}
                            disabled={isPending}
                            className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-200 transition-colors hover:border-emerald-400/50 hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            {isCompletingThis ? "Saving..." : "Mark done"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              isEditingThis
                                ? onCancelEdit()
                                : onStartEdit(item.id)
                            }
                            disabled={isPending}
                            aria-label={`Edit reminder for ${leadLabel}`}
                            className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900/75 px-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Pencil
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDelete(item.id)}
                            disabled={isPending}
                            aria-label={`Delete reminder for ${leadLabel}`}
                            className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border border-slate-700/80 bg-slate-900/75 px-2.5 text-xs font-medium text-slate-300 transition-colors hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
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
                            onClick={() => onConfirmDelete(item.id)}
                            disabled={isPending}
                            className="inline-flex h-7 cursor-pointer items-center rounded-md bg-red-600 px-2 text-xs font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-60"
                          >
                            {isDeletingThis ? "Deleting..." : "Confirm"}
                          </button>
                          <button
                            type="button"
                            onClick={onCancelDelete}
                            disabled={isPending}
                            className="inline-flex h-7 cursor-pointer items-center rounded-md border border-slate-700 bg-slate-900 px-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 disabled:opacity-60"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {isEditingThis && (
                    <EditFollowupPanel
                      key={`${item.id}-${item.due_at}-${item.note ?? ""}`}
                      item={item}
                      onClose={onCancelEdit}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

interface FollowupsPanelProps {
  overdue: FollowupRow[];
  dueToday: FollowupRow[];
  upcoming: FollowupRow[];
  hasError: boolean;
  leads: LeadRow[];
  defaultDueAt: string;
  serverIstDate: string;
  nextIstMidnightMs: number;
}

/** Displays Overdue, Due Today, and Upcoming IST follow-up reminders. */
export function FollowupsPanel({
  overdue,
  dueToday,
  upcoming,
  hasError,
  leads,
  defaultDueAt,
  serverIstDate,
  nextIstMidnightMs,
}: FollowupsPanelProps) {
  const router = useRouter();
  const [showAddForm, setShowAddForm] = useState(false);
  const [addFormDefaultDueAt, setAddFormDefaultDueAt] = useState(defaultDueAt);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingRowAction>(null);
  const [isPending, startTransition] = useTransition();
  const refreshedIstDateRef = useRef<string | null>(null);

  useEffect(() => {
    function refreshForNewIstDay() {
      if (refreshedIstDateRef.current === serverIstDate) {
        return;
      }
      refreshedIstDateRef.current = serverIstDate;
      router.refresh();
    }

    const delayMs = Math.max(0, nextIstMidnightMs - Date.now()) + 250;
    const midnightTimer = window.setTimeout(refreshForNewIstDay, delayMs);

    function handleVisibilityChange() {
      if (document.visibilityState !== "visible") {
        return;
      }
      const { todayIstDate } = getKolkataDayBoundsUtc();
      if (todayIstDate !== serverIstDate) {
        refreshForNewIstDay();
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      window.clearTimeout(midnightTimer);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [nextIstMidnightMs, router, serverIstDate]);

  function handleMarkDone(followupId: string) {
    setActionError(null);
    setPendingAction({ id: followupId, kind: "complete" });
    startTransition(async () => {
      const result = await completeFollowupAction(followupId);
      setPendingAction(null);
      if (!result.ok) {
        setActionError(
          result.error ?? "Unable to mark reminder as completed."
        );
      } else {
        setEditingId((prev) => (prev === followupId ? null : prev));
        setConfirmDeleteId((prev) => (prev === followupId ? null : prev));
      }
    });
  }

  function handleConfirmDelete(followupId: string) {
    setActionError(null);
    setPendingAction({ id: followupId, kind: "delete" });
    startTransition(async () => {
      const result = await deleteFollowupAction(followupId);
      setPendingAction(null);
      if (!result.ok) {
        setActionError(
          result.error ?? "Unable to delete this reminder right now."
        );
      } else {
        setConfirmDeleteId(null);
        setEditingId((prev) => (prev === followupId ? null : prev));
      }
    });
  }

  function handleStartEdit(followupId: string) {
    setShowAddForm(false);
    setConfirmDeleteId(null);
    setActionError(null);
    setEditingId(followupId);
  }

  function handleRequestDelete(followupId: string) {
    setShowAddForm(false);
    setEditingId(null);
    setActionError(null);
    setConfirmDeleteId(followupId);
  }

  const sharedGroupProps = {
    editingId,
    confirmDeleteId,
    pendingAction,
    isPending,
    onComplete: handleMarkDone,
    onStartEdit: handleStartEdit,
    onCancelEdit: () => setEditingId(null),
    onRequestDelete: handleRequestDelete,
    onCancelDelete: () => setConfirmDeleteId(null),
    onConfirmDelete: handleConfirmDelete,
  };

  return (
    <section className="glass-panel rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/10 text-sky-300">
            <BellRing className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight text-slate-50">
              Follow-up Reminders
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Scheduled in IST (Asia/Kolkata). Today&apos;s reminders stay under
              Due Today until midnight.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {overdue.length > 0 && (
            <Badge
              variant="neutral"
              className="border-amber-400/35 bg-amber-500/10 text-amber-200"
            >
              {overdue.length} Overdue
            </Badge>
          )}
          <Badge variant="accent">{dueToday.length} Due Today</Badge>
          <ActionButton
            type="button"
            variant="secondary"
            onClick={() => {
              const next = !showAddForm;
              if (next) {
                setAddFormDefaultDueAt(getDefaultIstDateTimeLocal());
                setEditingId(null);
                setConfirmDeleteId(null);
                setActionError(null);
              }
              setShowAddForm(next);
            }}
            className="min-h-9 px-3.5 py-1.5 text-xs"
          >
            {showAddForm ? (
              <>
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Close
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Reminder
              </>
            )}
          </ActionButton>
        </div>
      </div>

      {showAddForm && (
        <div className="mt-4">
          <AddFollowupForm
            leads={leads}
            defaultDueAt={addFormDefaultDueAt}
            onSuccess={() => setShowAddForm(false)}
            onCancel={() => setShowAddForm(false)}
          />
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="mt-4 flex items-start justify-between gap-2.5 rounded-xl border border-red-400/35 bg-red-500/10 p-3 text-xs text-red-200"
        >
          <div className="flex items-start gap-2">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-red-300"
              aria-hidden="true"
            />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Dismiss reminder error"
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
          <span>
            Unable to load reminders right now. Please refresh the page.
          </span>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <ReminderListGroup
              title="Overdue"
              emptyText="No overdue reminders."
              items={overdue}
              variant="overdue"
              {...sharedGroupProps}
            />
            <ReminderListGroup
              title="Due Today"
              emptyText="You're all caught up for today."
              items={dueToday}
              variant="today"
              {...sharedGroupProps}
            />
          </div>

          {upcoming.length > 0 && (
            <ReminderListGroup
              title="Upcoming"
              emptyText="No upcoming reminders."
              items={upcoming}
              variant="upcoming"
              {...sharedGroupProps}
            />
          )}
        </div>
      )}
    </section>
  );
}
