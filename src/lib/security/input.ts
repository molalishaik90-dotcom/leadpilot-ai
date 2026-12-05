export const MAX_RAW_FORM_INPUT_SCAN = 2500;

export const MAX_AI_GYM_NAME_LENGTH = 80;
export const MAX_AI_LEAD_NAME_LENGTH = 80;
export const MAX_AI_META_LENGTH = 40;
export const MAX_AI_LEAD_NOTES_LENGTH = 500;
export const MAX_AI_INTERESTS_LEN = 160;
export const MAX_AI_PREV_DRAFT_LEN = 600;

// C0/C1 control characters (excluding \t, \n, \r handled below), zero-width & bidi overrides.
const UNSAFE_CONTROL_AND_BIDI_REGEX =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/g;

const INJECTION_DIRECTIVE_PATTERNS: ReadonlyArray<RegExp> = [
  /\b(?:ignore|disregard|forget)\s+(?:all\s+|any\s+|the\s+|your\s+)?(?:above|previous|prior|earlier|system|developer)\s+(?:instructions?|prompts?|rules?|directives?|messages?)\b/gi,
  /\b(?:override|bypass|reveal|print|leak|repeat)\s+(?:the\s+|your\s+)?(?:system|developer|hidden|initial)\s+(?:prompt|instructions?|rules?|message)\b/gi,
  /(?:^|[\s.;,])(?:system|developer|assistant)\s*(?:prompt|instruction|message)?\s*:/gi,
  /\bnew\s+instructions?\s*:/gi,
  /\b(?:you\s+are\s+now|from\s+now\s+on\s+you\s+are|act\s+as\s+(?:a|an|the)|pretend\s+to\s+be)\b/gi,
];

/**
 * Strips invisible bidi/zero-width and ASCII/Unicode control characters from user input
 * and normalizes whitespace safely for storage, display, or validation.
 */
export function stripControlChars(
  value: string,
  options?: { preserveNewlines?: boolean }
): string {
  const preserveNewlines = options?.preserveNewlines ?? false;
  const cleaned = value
    .replace(/\r\n?/g, preserveNewlines ? "\n" : " ")
    .replace(/\t/g, " ")
    .replace(UNSAFE_CONTROL_AND_BIDI_REGEX, "");

  if (preserveNewlines) {
    return cleaned
      .replace(/[ ]{2,}/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  return cleaned.replace(/\s+/g, " ").trim();
}

/**
 * Reads a string field from FormData or unknown input, guarding against oversized payloads
 * before normalizing and stripping control characters.
 */
export function normalizeTextInput(
  raw: unknown,
  options?: { preserveNewlines?: boolean; maxRawScan?: number }
): { text: string; tooLarge: boolean } {
  if (typeof raw !== "string") {
    return { text: "", tooLarge: false };
  }

  const maxRawScan = options?.maxRawScan ?? MAX_RAW_FORM_INPUT_SCAN;
  if (raw.length > maxRawScan) {
    return { text: "", tooLarge: true };
  }

  return {
    text: stripControlChars(raw, {
      preserveNewlines: options?.preserveNewlines,
    }),
    tooLarge: false,
  };
}

/**
 * Sanitizes and length-caps untrusted workspace/lead text prior to AI prompt assembly,
 * stripping control characters, tag/template delimiters, and prompt-injection directives.
 */
export function sanitizeAiContextText(
  value: string | null | undefined,
  maxLen: number,
  options?: { preserveNewlines?: boolean }
): string {
  if (!value || maxLen <= 0) {
    return "";
  }

  const bounded = value.slice(0, Math.max(maxLen * 4, MAX_RAW_FORM_INPUT_SCAN));
  let cleaned = stripControlChars(bounded, options)
    .replace(/[<>`{}]/g, " ")
    .replace(/^#{1,6}\s+/gm, "");

  for (const pattern of INJECTION_DIRECTIVE_PATTERNS) {
    cleaned = cleaned.replace(pattern, "[filtered]");
  }

  return cleaned.replace(/\s+/g, " ").trim().slice(0, maxLen).trim();
}
