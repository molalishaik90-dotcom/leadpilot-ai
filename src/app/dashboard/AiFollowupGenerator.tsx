"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  FileText,
  Loader2,
  MessageSquareText,
  RefreshCw,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ActionButton } from "@/components/ui/ButtonLink";
import { Badge } from "@/components/ui/Badge";
import {
  AI_MESSAGE_TONE_OPTIONS,
  LEAD_SOURCE_OPTIONS,
  LEAD_STATUS_OPTIONS,
  MAX_AI_INTERESTS_LENGTH,
  buildWhatsAppUrl,
  validateAiFollowupRequest,
  type AiMessageTone,
  type AiUsageSummary,
  type LeadRow,
} from "./types";

const CLIENT_FETCH_TIMEOUT_MS = 20_000;
const BUSY_ERROR_FALLBACK =
  "AI draft service is busy right now—please try again in a few seconds.";

const SOURCE_LABEL_MAP: Record<string, string> = Object.fromEntries(
  LEAD_SOURCE_OPTIONS.map((option) => [option.value, option.label])
);

const STATUS_LABEL_MAP: Record<string, string> = Object.fromEntries(
  LEAD_STATUS_OPTIONS.map((option) => [option.value, option.label])
);

interface DraftRecord {
  leadId: string;
  text: string;
  hasMinimalContext: boolean;
}

interface AiFollowupGeneratorProps {
  leads?: LeadRow[];
  fixedLead?: LeadRow;
  gymName?: string | null;
  initialUsage?: AiUsageSummary;
  onClose?: () => void;
}

function formatUsageBadge(usage?: AiUsageSummary): string {
  if (!usage) {
    return "Draft Only";
  }
  if (usage.monthlyLimit !== null && usage.remainingThisPeriod !== null) {
    return `${usage.remainingThisPeriod}/${usage.monthlyLimit} AI drafts left`;
  }
  return "Draft Only · WhatsApp";
}

/**
 * Interactive AI WhatsApp follow-up draft generator supporting both a standalone
 * dashboard card (lead dropdown) and an inline per-lead mode inside LeadsList.
 */
export function AiFollowupGenerator({
  leads = [],
  fixedLead,
  gymName,
  initialUsage,
  onClose,
}: AiFollowupGeneratorProps) {
  const router = useRouter();
  const [selectedLeadId, setSelectedLeadId] = useState<string>(
    fixedLead?.id ?? leads[0]?.id ?? ""
  );
  const [tone, setTone] = useState<AiMessageTone>("warm");
  const [interests, setInterests] = useState("");
  const [draftRecord, setDraftRecord] = useState<DraftRecord | null>(null);
  const [usage, setUsage] = useState<AiUsageSummary | undefined>(initialUsage);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [generationMode, setGenerationMode] = useState<
    "generate" | "regenerate" | null
  >(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const isPending = isGenerating;
  const copyTimerRef = useRef<number | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const lastRequestFinishedAtRef = useRef<number>(0);
  const inFlightRef = useRef<boolean>(false);
  const isMountedRef = useRef<boolean>(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      abortControllerRef.current?.abort();
    };
  }, []);

  const selectedLead =
    fixedLead ??
    leads.find((lead) => lead.id === selectedLeadId) ??
    leads[0] ??
    null;

  const activeDraft =
    draftRecord && selectedLead && draftRecord.leadId === selectedLead.id
      ? draftRecord
      : null;

  const whatsAppUrl =
    activeDraft && selectedLead
      ? buildWhatsAppUrl(selectedLead.phone, activeDraft.text)
      : null;

  const isInlineMode = Boolean(fixedLead);
  const hasNotes = Boolean(selectedLead?.notes?.trim());
  const sourceLabel = selectedLead
    ? SOURCE_LABEL_MAP[selectedLead.source] ?? selectedLead.source
    : "";
  const statusLabel = selectedLead
    ? STATUS_LABEL_MAP[selectedLead.status] ?? selectedLead.status
    : "";

  function clearCopyFeedback() {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    setCopied(false);
  }

  function runGeneration(mode: "generate" | "regenerate") {
    if (inFlightRef.current || isPending) {
      return;
    }

    if (!selectedLead) {
      setErrorMessage("Please select a lead first.");
      return;
    }

    const msSinceLastRun = Date.now() - lastRequestFinishedAtRef.current;
    if (lastRequestFinishedAtRef.current > 0 && msSinceLastRun < 2_500) {
      setErrorMessage(
        "Please wait a couple of seconds before generating another draft."
      );
      return;
    }

    const previousDraft =
      mode === "regenerate" && activeDraft?.text ? activeDraft.text : undefined;

    const validation = validateAiFollowupRequest({
      leadId: selectedLead.id,
      tone,
      interests,
      previousDraft,
    });

    if (!validation.ok) {
      setErrorMessage(validation.error);
      return;
    }

    setErrorMessage(null);
    clearCopyFeedback();
    setGenerationMode(mode);

    const combinedGoalOrNotes = [
      selectedLead.notes?.trim() ?? "",
      validation.data.interests?.trim() ?? "",
    ]
      .filter(Boolean)
      .join(" · ")
      .slice(0, 680);

    const controller = new AbortController();
    abortControllerRef.current?.abort();
    abortControllerRef.current = controller;
    inFlightRef.current = true;
    setIsGenerating(true);

    let didTimeout = false;
    const timeoutId = window.setTimeout(() => {
      didTimeout = true;
      controller.abort();
    }, CLIENT_FETCH_TIMEOUT_MS);

    void (async () => {
      try {
        const supabase = createClient();
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError || !session?.access_token) {
          if (isMountedRef.current && !controller.signal.aborted) {
            setErrorMessage(
              "Your sign-in session expired. Please refresh or sign in again."
            );
          }
          return;
        }

        const response = await fetch("/api/generate-draft", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          signal: controller.signal,
          body: JSON.stringify({
            leadId: validation.data.leadId,
            leadName: selectedLead.name?.trim() || "Guest",
            gymName: gymName?.trim() || "Our Gym",
            goalOrNotes: combinedGoalOrNotes || undefined,
            tone: validation.data.tone,
            leadSource: selectedLead.source,
            leadStatus: selectedLead.status,
            previousDraft: validation.data.previousDraft ?? undefined,
          }),
        });

        let payload: {
          draft?: string;
          error?: string;
          usage?: AiUsageSummary;
          hasMinimalContext?: boolean;
        } | null = null;
        try {
          payload = (await response.json()) as {
            draft?: string;
            error?: string;
            usage?: AiUsageSummary;
            hasMinimalContext?: boolean;
          };
        } catch {
          payload = null;
        }

        if (!isMountedRef.current || controller.signal.aborted) {
          return;
        }

        if (payload?.usage) {
          setUsage(payload.usage);
        }

        if (!response.ok || !payload?.draft) {
          const fallbackMessage =
            response.status === 429 || response.status >= 500
              ? BUSY_ERROR_FALLBACK
              : "Unable to generate a follow-up draft right now. Please try again.";
          setErrorMessage(payload?.error || fallbackMessage);
          return;
        }

        setDraftRecord({
          leadId: selectedLead.id,
          text: payload.draft,
          hasMinimalContext: Boolean(payload.hasMinimalContext),
        });
        router.refresh();
      } catch (err) {
        if (didTimeout) {
          if (isMountedRef.current) {
            setErrorMessage(BUSY_ERROR_FALLBACK);
          }
          return;
        }
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        if (isMountedRef.current && !controller.signal.aborted) {
          setErrorMessage(BUSY_ERROR_FALLBACK);
        }
      } finally {
        window.clearTimeout(timeoutId);
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        inFlightRef.current = false;
        lastRequestFinishedAtRef.current = Date.now();
        if (isMountedRef.current) {
          setIsGenerating(false);
          setGenerationMode(null);
        }
      }
    })();
  }

  async function handleCopyDraft() {
    if (!activeDraft?.text) {
      return;
    }

    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      setErrorMessage(
        "Clipboard copy is unavailable in this browser. Please select the text and copy manually."
      );
      return;
    }

    try {
      await navigator.clipboard.writeText(activeDraft.text);
      setErrorMessage(null);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      setErrorMessage(
        "Unable to copy automatically. Please select the message text and copy manually."
      );
    }
  }

  const content = (
    <div className="space-y-4">
      {isInlineMode ? (
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-sky-300" aria-hidden="true" />
            <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
              AI WhatsApp Draft · {fixedLead?.name?.trim() || "Lead"}
            </p>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              aria-label="Close AI message generator"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100 disabled:opacity-50"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/10 text-sky-300">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold tracking-tight text-slate-50">
                AI Follow-up Generator
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                Create personalized WhatsApp drafts from lead details.
              </p>
            </div>
          </div>
          <Badge variant="accent">{formatUsageBadge(usage)}</Badge>
        </div>
      )}

      {errorMessage && (
        <div
          id={`ai-error-${selectedLead?.id ?? "none"}-${isInlineMode ? "inline" : "card"}`}
          role="alert"
          className="flex items-start justify-between gap-2.5 rounded-xl border border-red-400/35 bg-red-500/10 p-3 text-xs text-red-200"
        >
          <div className="flex items-start gap-2">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-red-300"
              aria-hidden="true"
            />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            aria-label="Dismiss AI error"
            className="cursor-pointer rounded p-0.5 text-red-300 hover:text-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {!isInlineMode && (
        <div>
          <label
            htmlFor="ai-generator-lead"
            className="block text-xs font-medium text-slate-300"
          >
            Lead
          </label>
          {leads.length === 0 ? (
            <p className="mt-1.5 rounded-xl border border-dashed border-slate-800 bg-slate-950/50 px-3.5 py-3 text-xs text-slate-400">
              No leads in this view. Add a lead or clear search to draft a
              follow-up message.
            </p>
          ) : (
            <div className="relative mt-1.5">
              <User
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <select
                id="ai-generator-lead"
                value={selectedLead?.id ?? ""}
                disabled={isPending}
                onChange={(event) => {
                  setSelectedLeadId(event.target.value);
                  setErrorMessage(null);
                  clearCopyFeedback();
                }}
                className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-slate-700/80 bg-slate-950/80 pl-9 pr-9 text-xs text-slate-50 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30 disabled:opacity-60"
              >
                {leads.map((lead) => (
                  <option
                    key={lead.id}
                    value={lead.id}
                    className="bg-slate-950 text-slate-50"
                  >
                    {lead.name?.trim() || "Unnamed lead"} ({lead.phone})
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
            </div>
          )}
        </div>
      )}

      {selectedLead && (
        <>
          <div className="rounded-xl border border-slate-800/85 bg-slate-950/55 px-3.5 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2 text-slate-300">
              <span className="rounded-md border border-slate-700/80 bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-slate-200">
                Source: {sourceLabel}
              </span>
              <span className="rounded-md border border-slate-700/80 bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-slate-200">
                Stage: {statusLabel}
              </span>
            </div>
            {hasNotes ? (
              <p className="mt-2 line-clamp-2 leading-relaxed text-slate-300">
                <span className="font-medium text-slate-400">Notes: </span>
                {selectedLead.notes}
              </p>
            ) : (
              <p className="mt-2 text-slate-400">
                No notes saved for this lead yet — AI will personalize using
                name, source, and stage (or add interests below).
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`ai-tone-${selectedLead.id}-${isInlineMode ? "inline" : "card"}`}
                className="block text-xs font-medium text-slate-300"
              >
                Message tone
              </label>
              <div className="relative mt-1">
                <select
                  id={`ai-tone-${selectedLead.id}-${isInlineMode ? "inline" : "card"}`}
                  value={tone}
                  disabled={isPending}
                  onChange={(event) =>
                    setTone(event.target.value as AiMessageTone)
                  }
                  className="h-9 w-full cursor-pointer appearance-none rounded-lg border border-slate-700/80 bg-slate-900/90 pl-3 pr-8 text-xs text-slate-50 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30 disabled:opacity-60"
                >
                  {AI_MESSAGE_TONE_OPTIONS.map((option) => (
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
                  className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor={`ai-interests-${selectedLead.id}-${isInlineMode ? "inline" : "card"}`}
                className="block text-xs font-medium text-slate-300"
              >
                Interests / focus{" "}
                <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <div className="relative mt-1">
                <FileText
                  className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-300"
                  aria-hidden="true"
                />
                <input
                  id={`ai-interests-${selectedLead.id}-${isInlineMode ? "inline" : "card"}`}
                  type="text"
                  value={interests}
                  maxLength={MAX_AI_INTERESTS_LENGTH}
                  disabled={isPending}
                  aria-invalid={Boolean(errorMessage)}
                  aria-describedby={
                    errorMessage
                      ? `ai-error-${selectedLead.id}-${isInlineMode ? "inline" : "card"}`
                      : undefined
                  }
                  onChange={(event) => {
                    setInterests(event.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="e.g. fat loss, morning batch, trial..."
                  className="h-9 w-full rounded-lg border border-slate-700/80 bg-slate-900/90 pl-9 pr-3 text-xs text-slate-50 placeholder:text-slate-400 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30 disabled:opacity-60"
                />
              </div>
            </div>
          </div>

          {!activeDraft && (
            <ActionButton
              type="button"
              variant="primary"
              disabled={isPending}
              onClick={() => runGeneration("generate")}
              className="min-h-10 w-full py-2 text-xs sm:text-sm"
            >
              {isPending ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  Generating WhatsApp draft...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Generate WhatsApp Draft
                </>
              )}
            </ActionButton>
          )}

          {activeDraft && (
            <div className="space-y-3 rounded-xl border border-sky-400/25 bg-slate-950/75 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor={`ai-draft-output-${selectedLead.id}-${isInlineMode ? "inline" : "card"}`}
                  className="flex items-center gap-1.5 text-xs font-semibold text-sky-200"
                >
                  <MessageSquareText
                    className="h-3.5 w-3.5 text-sky-300"
                    aria-hidden="true"
                  />
                  Generated WhatsApp Draft
                </label>
                {activeDraft.hasMinimalContext && (
                  <span className="text-[11px] text-slate-400">
                    Based on name &amp; source (no notes added)
                  </span>
                )}
              </div>

              <textarea
                id={`ai-draft-output-${selectedLead.id}-${isInlineMode ? "inline" : "card"}`}
                rows={4}
                value={activeDraft.text}
                disabled={isPending}
                onChange={(event) => {
                  const nextText = event.target.value;
                  setDraftRecord((prev) =>
                    prev && prev.leadId === selectedLead.id
                      ? { ...prev, text: nextText }
                      : prev
                  );
                  if (copied) clearCopyFeedback();
                }}
                className="w-full resize-y rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-2.5 text-xs leading-relaxed text-slate-100 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30 disabled:opacity-60"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] text-slate-400">
                  Draft only — copy and send manually in WhatsApp.
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => runGeneration("regenerate")}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isPending && generationMode === "regenerate" ? (
                      <>
                        <Loader2
                          className="h-3.5 w-3.5 animate-spin"
                          aria-hidden="true"
                        />
                        Regenerating...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        Regenerate
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isPending || !activeDraft.text.trim()}
                    onClick={handleCopyDraft}
                    className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy
                      </>
                    )}
                  </button>

                  {whatsAppUrl && !isPending ? (
                    <a
                      href={whatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-3 text-xs font-semibold text-emerald-200 transition-colors hover:border-emerald-400/55 hover:bg-emerald-500/25 hover:text-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      Open in WhatsApp
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      title={
                        !whatsAppUrl
                          ? "A valid lead phone number (10+ digits) and message are required."
                          : undefined
                      }
                      className="inline-flex h-8 cursor-not-allowed items-center gap-1.5 rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-200 opacity-50"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      Open in WhatsApp
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );

  if (isInlineMode) {
    return (
      <div className="mt-4 rounded-xl border border-sky-400/25 bg-slate-950/80 p-4">
        {content}
      </div>
    );
  }

  return <section className="glass-panel rounded-2xl p-6">{content}</section>;
}
