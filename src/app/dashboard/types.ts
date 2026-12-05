import {
  normalizeTextInput,
  sanitizeAiContextText,
  stripControlChars,
} from "@/lib/security/input";

export const LEAD_SOURCES = [
  "walk_in",
  "phone",
  "instagram",
  "facebook",
  "website",
  "referral",
  "other",
] as const;

export type LeadSource = (typeof LEAD_SOURCES)[number];

export const LEAD_SOURCE_OPTIONS: ReadonlyArray<{
  value: LeadSource;
  label: string;
}> = [
    { value: "walk_in", label: "Walk-in" },
    { value: "phone", label: "Phone" },
    { value: "instagram", label: "Instagram" },
    { value: "facebook", label: "Facebook" },
    { value: "website", label: "Website" },
    { value: "referral", label: "Referral" },
    { value: "other", label: "Other" },
  ];

export const LEAD_STATUSES = [
  "new",
  "contacted",
  "trial_booked",
  "joined",
  "lost",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_STATUS_OPTIONS: ReadonlyArray<{
  value: LeadStatus;
  label: string;
}> = [
    { value: "new", label: "New" },
    { value: "contacted", label: "Contacted" },
    { value: "trial_booked", label: "Trial Booked" },
    { value: "joined", label: "Joined" },
    { value: "lost", label: "Lost" },
  ];

export const MAX_LEAD_NAME_LENGTH = 80;
export const MIN_LEAD_PHONE_LENGTH = 7;
export const MAX_LEAD_PHONE_LENGTH = 20;
export const MAX_LEAD_NOTES_LENGTH = 500;
export const MAX_SEARCH_QUERY_LENGTH = 50;
export const MAX_FOLLOWUP_NOTE_LENGTH = 500;
export const MAX_AI_INTERESTS_LENGTH = 160;
export const MAX_AI_PREVIOUS_DRAFT_LENGTH = 600;
export const MIN_LEAD_PHONE_DIGITS = 7;
export const MAX_LEAD_PHONE_DIGITS = 15;
export const PHONE_ALLOWED_REGEX = /^\+?[0-9()\-\s]{7,20}$/;

export const AI_MESSAGE_TONES = ["warm", "concise", "trial_invite"] as const;

export type AiMessageTone = (typeof AI_MESSAGE_TONES)[number];

export const AI_MESSAGE_TONE_OPTIONS: ReadonlyArray<{
  value: AiMessageTone;
  label: string;
}> = [
    { value: "warm", label: "Warm & Friendly" },
    { value: "concise", label: "Quick Check-in" },
    { value: "trial_invite", label: "Trial Session Invite" },
  ];

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const NAIVE_DATETIME_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/;

const ALLOWED_SOURCE_SET = new Set<string>(LEAD_SOURCES);
const ALLOWED_STATUS_SET = new Set<string>(LEAD_STATUSES);
const ALLOWED_AI_TONE_SET = new Set<string>(AI_MESSAGE_TONES);

const IST_TIMEZONE = "Asia/Kolkata";
const IST_OFFSET_MS = 19_800_000; // Fixed UTC+05:30 offset (IST has no DST).
const DAY_MS = 86_400_000;

const IST_DISPLAY_FORMATTER = new Intl.DateTimeFormat("en-IN", {
  timeZone: IST_TIMEZONE,
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

export interface LeadRow {
  id: string;
  name: string;
  phone: string;
  notes: string | null;
  source: string;
  status: string;
  created_at: string;
}

export interface AddLeadActionState {
  error: string | null;
  success: string | null;
  submissionId: number;
}

export interface EditLeadActionState {
  error: string | null;
  success: boolean;
}

export interface LeadMutationResult {
  ok: boolean;
  error?: string;
}

export interface ValidatedLeadInput {
  name: string;
  phone: string;
  source: LeadSource;
  notes: string | null;
}

export interface FollowupLeadSummary {
  name: string;
  phone: string;
}

export interface FollowupRow {
  id: string;
  lead_id: string;
  due_at: string;
  note: string | null;
  is_done: boolean;
  completed_at: string | null;
  created_at: string;
  lead: FollowupLeadSummary | null;
}

export interface RawFollowupRecord {
  id: string;
  lead_id: string;
  due_at: string;
  note: string | null;
  is_done: boolean;
  completed_at: string | null;
  created_at: string;
  leads?:
  | { name?: string | null; phone?: string | null }
  | Array<{ name?: string | null; phone?: string | null }>
  | null;
}

export interface AddFollowupActionState {
  error: string | null;
  success: string | null;
  submissionId: number;
}

export interface EditFollowupActionState {
  error: string | null;
  success: boolean;
}

export interface FollowupMutationResult {
  ok: boolean;
  error?: string;
}

export interface ValidatedFollowupScheduleInput {
  dueAtUtc: string;
  note: string | null;
}

export interface ValidatedFollowupInput extends ValidatedFollowupScheduleInput {
  leadId: string;
}

export interface AiUsageSummary {
  planTier: string;
  monthlyLimit: number | null;
  usedThisPeriod: number;
  remainingThisPeriod: number | null;
}

export interface GenerateFollowupDraftResult {
  ok: boolean;
  draft?: string;
  error?: string;
  errorCode?:
  | "NOT_CONFIGURED"
  | "QUOTA_EXCEEDED"
  | "RATE_LIMITED"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "API_ERROR";
  usage?: AiUsageSummary;
  hasMinimalContext?: boolean;
}

export interface ValidatedAiFollowupRequest {
  leadId: string;
  tone: AiMessageTone;
  interests: string | null;
  previousDraft: string | null;
}

export interface KolkataDayBounds {
  todayIstDate: string;
  startOfTodayUtc: string;
  endOfTodayUtc: string;
  startOfTomorrowUtc: string;
  startOfTodayMs: number;
  startOfTomorrowMs: number;
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function getIstParts(date: Date): {
  year: string;
  month: string;
  day: string;
  hour: string;
  minute: string;
} {
  const istShifted = new Date(date.getTime() + IST_OFFSET_MS);
  return {
    year: String(istShifted.getUTCFullYear()).padStart(4, "0"),
    month: pad2(istShifted.getUTCMonth() + 1),
    day: pad2(istShifted.getUTCDate()),
    hour: pad2(istShifted.getUTCHours()),
    minute: pad2(istShifted.getUTCMinutes()),
  };
}

/** Computes start and end of today in Asia/Kolkata converted to UTC bounds. */
export function getKolkataDayBoundsUtc(
  referenceDate: Date = new Date()
): KolkataDayBounds {
  const { year, month, day } = getIstParts(referenceDate);
  const todayIstDate = `${year}-${month}-${day}`;
  const startOfTodayMs =
    Date.UTC(Number(year), Number(month) - 1, Number(day), 0, 0, 0, 0) -
    IST_OFFSET_MS;
  const startOfTomorrowMs = startOfTodayMs + DAY_MS;
  const endOfTodayMs = startOfTomorrowMs - 1;

  return {
    todayIstDate,
    startOfTodayUtc: new Date(startOfTodayMs).toISOString(),
    endOfTodayUtc: new Date(endOfTodayMs).toISOString(),
    startOfTomorrowUtc: new Date(startOfTomorrowMs).toISOString(),
    startOfTodayMs,
    startOfTomorrowMs,
  };
}

/** Returns a default YYYY-MM-DDTHH:mm string for tomorrow at 10:00 AM IST. */
export function getDefaultIstDateTimeLocal(
  referenceDate: Date = new Date()
): string {
  const { startOfTomorrowMs } = getKolkataDayBoundsUtc(referenceDate);
  const { year, month, day } = getIstParts(new Date(startOfTomorrowMs));
  return `${year}-${month}-${day}T10:00`;
}

/** Formats an ISO timestamp into a YYYY-MM-DDTHH:mm datetime-local value in IST. */
export function formatIstDateTimeLocal(isoValue: string): string {
  const parsedMs = parseUtcTimestampMs(isoValue);
  if (Number.isNaN(parsedMs)) {
    return "";
  }
  const { year, month, day, hour, minute } = getIstParts(new Date(parsedMs));
  return `${year}-${month}-${day}T${hour}:${minute}`;
}

/** Parses an ISO/Postgres timestamptz string into UTC epoch milliseconds. */
export function parseUtcTimestampMs(value: string): number {
  const trimmed = value.trim();
  if (!trimmed) {
    return Number.NaN;
  }
  const normalized = trimmed
    .replace(
      /^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2}:\d{2}(?:\.\d+)?)(.*)$/,
      "$1T$2$3"
    )
    .replace(/([+-]\d{2})(\d{2})$/, "$1:$2")
    .replace(/([+-]\d{2})$/, "$1:00");
  return Date.parse(normalized);
}

/** Parses a naive datetime-local value as Asia/Kolkata (+05:30) and returns UTC ISO. */
export function parseIstDateTimeToUtcIso(rawValue: unknown): string | null {
  if (typeof rawValue !== "string") {
    return null;
  }

  const trimmed = rawValue.trim();
  const match = NAIVE_DATETIME_REGEX.exec(trimmed);
  if (!match) {
    return null;
  }

  const [, yearStr, monthStr, dayStr, hourStr, minuteStr, secondStr] = match;
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  const second = Number(secondStr ?? "0");

  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31 ||
    hour > 23 ||
    minute > 59 ||
    second > 59
  ) {
    return null;
  }

  const utcMs =
    Date.UTC(year, month - 1, day, hour, minute, second, 0) - IST_OFFSET_MS;
  const parsed = new Date(utcMs);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  const roundTrip = getIstParts(parsed);
  if (
    roundTrip.year !== yearStr ||
    roundTrip.month !== monthStr ||
    roundTrip.day !== dayStr ||
    roundTrip.hour !== hourStr ||
    roundTrip.minute !== minuteStr
  ) {
    return null;
  }

  return parsed.toISOString();
}

/** Formats an ISO timestamp for consistent display in Asia/Kolkata. */
export function formatIstDateTime(isoValue: string): string {
  const parsedMs = parseUtcTimestampMs(isoValue);
  if (Number.isNaN(parsedMs)) {
    return "—";
  }
  return IST_DISPLAY_FORMATTER.format(new Date(parsedMs));
}

/** Normalizes Supabase followups rows with joined lead details. */
export function mapFollowupRows(rows: RawFollowupRecord[]): FollowupRow[] {
  return rows.map((row) => {
    const rawLead = Array.isArray(row.leads) ? row.leads[0] : row.leads;
    const lead =
      rawLead && typeof rawLead.name === "string"
        ? {
          name: rawLead.name,
          phone: typeof rawLead.phone === "string" ? rawLead.phone : "",
        }
        : null;

    return {
      id: row.id,
      lead_id: row.lead_id,
      due_at: row.due_at,
      note: row.note,
      is_done: row.is_done,
      completed_at: row.completed_at,
      created_at: row.created_at,
      lead,
    };
  });
}

/** Checks that a string is a valid UUID. */
export function isValidUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_REGEX.test(value.trim());
}

/** Checks that a string is in the allowed lead status whitelist. */
export function isValidLeadStatus(value: unknown): value is LeadStatus {
  return typeof value === "string" && ALLOWED_STATUS_SET.has(value.trim());
}

/** Strips control/PostgREST/LIKE filter characters and enforces max 50 chars. */
export function sanitizeSearchQuery(rawQuery: unknown): string {
  const firstValue = Array.isArray(rawQuery) ? rawQuery[0] : rawQuery;
  if (typeof firstValue !== "string") {
    return "";
  }

  return stripControlChars(firstValue.slice(0, 200))
    .replace(/[%_,()*\\"]/g, "")
    .trim()
    .slice(0, MAX_SEARCH_QUERY_LENGTH)
    .trim();
}

/** Validates and normalizes lead form fields identically on client and server. */
export function validateLeadInput(
  formData: FormData
): { ok: true; data: ValidatedLeadInput } | { ok: false; error: string } {
  const nameResult = normalizeTextInput(formData.get("name"), {
    preserveNewlines: false,
    maxRawScan: 500,
  });
  if (nameResult.tooLarge || nameResult.text.length > MAX_LEAD_NAME_LENGTH) {
    return {
      ok: false,
      error: `Name must be ${MAX_LEAD_NAME_LENGTH} characters or fewer.`,
    };
  }
  const name = nameResult.text;

  if (!name) {
    return { ok: false, error: "Please enter the lead's full name." };
  }

  if (!/[\p{L}\p{N}]/u.test(name)) {
    return { ok: false, error: "Please enter a valid full name." };
  }

  const phoneResult = normalizeTextInput(formData.get("phone"), {
    preserveNewlines: false,
    maxRawScan: 100,
  });
  if (phoneResult.tooLarge) {
    return {
      ok: false,
      error:
        "Please enter a valid phone number (7-15 digits using only numbers, spaces, +, -, or parentheses).",
    };
  }
  const phone = phoneResult.text;
  const phoneDigits = phone.replace(/\D/g, "");

  if (
    phone.length < MIN_LEAD_PHONE_LENGTH ||
    phone.length > MAX_LEAD_PHONE_LENGTH ||
    !PHONE_ALLOWED_REGEX.test(phone) ||
    phoneDigits.length < MIN_LEAD_PHONE_DIGITS ||
    phoneDigits.length > MAX_LEAD_PHONE_DIGITS
  ) {
    return {
      ok: false,
      error:
        "Please enter a valid phone number (7-15 digits using only numbers, spaces, +, -, or parentheses).",
    };
  }

  const sourceResult = normalizeTextInput(formData.get("source"), {
    preserveNewlines: false,
    maxRawScan: 64,
  });
  const source = sourceResult.text;
  if (sourceResult.tooLarge || !ALLOWED_SOURCE_SET.has(source)) {
    return { ok: false, error: "Please select a valid lead source." };
  }

  const notesResult = normalizeTextInput(formData.get("notes"), {
    preserveNewlines: true,
    maxRawScan: 2500,
  });
  if (notesResult.tooLarge || notesResult.text.length > MAX_LEAD_NOTES_LENGTH) {
    return {
      ok: false,
      error: `Notes must be ${MAX_LEAD_NOTES_LENGTH} characters or fewer.`,
    };
  }
  const notes = notesResult.text;

  return {
    ok: true,
    data: {
      name,
      phone,
      source: source as LeadSource,
      notes: notes.length > 0 ? notes : null,
    },
  };
}

/** Validates reminder date/time (IST) and optional note cleanly for create and edit. */
export function validateFollowupScheduleInput(
  formData: FormData
):
  | { ok: true; data: ValidatedFollowupScheduleInput }
  | { ok: false; error: string } {
  const rawDueAt = formData.get("dueAt");

  const dueAtUtc = parseIstDateTimeToUtcIso(rawDueAt);
  if (!dueAtUtc) {
    return {
      ok: false,
      error: "Please enter a valid reminder date and time (IST).",
    };
  }

  const noteResult = normalizeTextInput(formData.get("note"), {
    preserveNewlines: true,
    maxRawScan: 2500,
  });
  if (noteResult.tooLarge || noteResult.text.length > MAX_FOLLOWUP_NOTE_LENGTH) {
    return {
      ok: false,
      error: `Reminder note must be ${MAX_FOLLOWUP_NOTE_LENGTH} characters or fewer.`,
    };
  }
  const note = noteResult.text;

  return {
    ok: true,
    data: {
      dueAtUtc,
      note: note.length > 0 ? note : null,
    },
  };
}

/** Validates and normalizes follow-up reminder inputs with IST parsing. */
export function validateFollowupInput(
  formData: FormData
): { ok: true; data: ValidatedFollowupInput } | { ok: false; error: string } {
  const rawLeadId = formData.get("leadId");

  if (!isValidUuid(rawLeadId)) {
    return { ok: false, error: "Please select a valid lead." };
  }
  const leadId = rawLeadId.trim();

  const scheduleValidation = validateFollowupScheduleInput(formData);
  if (!scheduleValidation.ok) {
    return scheduleValidation;
  }

  return {
    ok: true,
    data: {
      leadId,
      dueAtUtc: scheduleValidation.data.dueAtUtc,
      note: scheduleValidation.data.note,
    },
  };
}

/** Validates AI follow-up generation inputs cleanly on client and server. */
export function validateAiFollowupRequest(rawInput: {
  leadId?: unknown;
  tone?: unknown;
  interests?: unknown;
  previousDraft?: unknown;
}):
  | { ok: true; data: ValidatedAiFollowupRequest }
  | { ok: false; error: string } {
  if (!isValidUuid(rawInput.leadId)) {
    return { ok: false, error: "Please select a valid lead." };
  }
  const leadId = rawInput.leadId.trim();

  const rawTone =
    typeof rawInput.tone === "string" && rawInput.tone.trim()
      ? rawInput.tone.trim()
      : "warm";
  if (!ALLOWED_AI_TONE_SET.has(rawTone)) {
    return { ok: false, error: "Please select a valid message tone." };
  }

  const interestsResult = normalizeTextInput(rawInput.interests, {
    preserveNewlines: false,
    maxRawScan: 800,
  });
  if (
    interestsResult.tooLarge ||
    interestsResult.text.length > MAX_AI_INTERESTS_LENGTH
  ) {
    return {
      ok: false,
      error: `Interests/focus must be ${MAX_AI_INTERESTS_LENGTH} characters or fewer.`,
    };
  }

  const sanitizedInterests = sanitizeAiContextText(
    interestsResult.text,
    MAX_AI_INTERESTS_LENGTH
  );

  if (
    typeof rawInput.previousDraft === "string" &&
    rawInput.previousDraft.length > 4000
  ) {
    return {
      ok: false,
      error: "Previous draft text is too large. Please generate a fresh draft.",
    };
  }

  const sanitizedPreviousDraft =
    typeof rawInput.previousDraft === "string"
      ? sanitizeAiContextText(
          rawInput.previousDraft,
          MAX_AI_PREVIOUS_DRAFT_LENGTH
        )
      : "";
  const previousDraft =
    sanitizedPreviousDraft.length > 0 ? sanitizedPreviousDraft : null;

  return {
    ok: true,
    data: {
      leadId,
      tone: rawTone as AiMessageTone,
      interests: sanitizedInterests.length > 0 ? sanitizedInterests : null,
      previousDraft,
    },
  };
}

/** Builds a pre-filled WhatsApp wa.me draft URL or returns null when phone/message is invalid. */
export function buildWhatsAppUrl(
  phone: string | null | undefined,
  message: string
): string | null {
  const trimmedMessage = message.trim();
  if (!trimmedMessage) {
    return null;
  }

  let digits = (phone ?? "").replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length === 10) {
    digits = `91${digits}`;
  }

  if (digits.length < 10) {
    return null;
  }

  return `https://wa.me/${digits}?text=${encodeURIComponent(trimmedMessage)}`;
}
