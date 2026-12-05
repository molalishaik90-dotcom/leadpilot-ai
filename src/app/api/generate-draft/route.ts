import { createClient } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import {
  AI_MESSAGE_TONES,
  isValidUuid,
  type AiMessageTone,
  type AiUsageSummary,
} from "@/app/dashboard/types";
import { generateWhatsAppFollowupDraft } from "@/lib/ai/followup-generator";
import {
  checkAiGenerationQuota,
  checkRecentAiBurstInDb,
  recordAiGenerationUsage,
  toSafeUsageSummary,
} from "@/lib/ai/usage";
import {
  MAX_AI_GYM_NAME_LENGTH,
  MAX_AI_LEAD_NAME_LENGTH,
  MAX_AI_META_LENGTH,
  MAX_AI_PREV_DRAFT_LEN,
  normalizeTextInput,
  sanitizeAiContextText,
} from "@/lib/security/input";
import { checkAiBurstRateLimit } from "@/lib/security/rate-limit";

const MAX_REQUEST_BODY_CHARS = 12_000;
const MAX_GOAL_OR_NOTES_LENGTH = 680;
const ALLOWED_TONE_SET = new Set<string>(AI_MESSAGE_TONES);
// Replaces legacy gemini-2.5-flash with current gemini-3.8-flash per @google/genai guidelines.
const ENDPOINT_GEMINI_MODEL = "gemini-3.8-flash";

interface GenerateDraftPayload {
  leadName: string;
  gymName: string;
  goalOrNotes: string | null;
  tone: AiMessageTone;
  leadId: string | null;
  leadSource: string;
  leadStatus: string;
  previousDraft: string | null;
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  extraHeaders?: Record<string, string>
): NextResponse {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

function methodNotAllowed(): NextResponse {
  return jsonResponse(
    { error: "Method not allowed. Use POST." },
    405,
    { Allow: "POST" }
  );
}

function extractBearerToken(request: NextRequest): string | null {
  const header = request.headers.get("authorization");
  if (!header) {
    return null;
  }

  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  const token = match?.[1]?.trim() ?? "";
  if (!token || token.length > 4096) {
    return null;
  }

  return token;
}

function validateGenerateDraftPayload(
  rawBody: unknown
):
  | { ok: true; data: GenerateDraftPayload }
  | { ok: false; error: string } {
  if (
    typeof rawBody !== "object" ||
    rawBody === null ||
    Array.isArray(rawBody)
  ) {
    return { ok: false, error: "Invalid request payload." };
  }

  const body = rawBody as Record<string, unknown>;

  const leadNameNormalized = normalizeTextInput(body.leadName, {
    preserveNewlines: false,
    maxRawScan: 300,
  });
  if (
    leadNameNormalized.tooLarge ||
    leadNameNormalized.text.length > MAX_AI_LEAD_NAME_LENGTH
  ) {
    return {
      ok: false,
      error: `Lead name must be ${MAX_AI_LEAD_NAME_LENGTH} characters or fewer.`,
    };
  }
  const leadName = sanitizeAiContextText(
    leadNameNormalized.text,
    MAX_AI_LEAD_NAME_LENGTH
  );
  if (!leadName || !/[\p{L}\p{N}]/u.test(leadName)) {
    return { ok: false, error: "Please provide a valid lead name." };
  }

  const gymNameNormalized = normalizeTextInput(body.gymName, {
    preserveNewlines: false,
    maxRawScan: 300,
  });
  if (
    gymNameNormalized.tooLarge ||
    gymNameNormalized.text.length > MAX_AI_GYM_NAME_LENGTH
  ) {
    return {
      ok: false,
      error: `Gym name must be ${MAX_AI_GYM_NAME_LENGTH} characters or fewer.`,
    };
  }
  const gymName = sanitizeAiContextText(
    gymNameNormalized.text,
    MAX_AI_GYM_NAME_LENGTH
  );
  if (!gymName || !/[\p{L}\p{N}]/u.test(gymName)) {
    return { ok: false, error: "Please provide a valid gym name." };
  }

  if (body.goalOrNotes !== undefined && body.goalOrNotes !== null && typeof body.goalOrNotes !== "string") {
    return { ok: false, error: "Goal or notes must be plain text." };
  }
  const goalNormalized = normalizeTextInput(body.goalOrNotes, {
    preserveNewlines: true,
    maxRawScan: 2500,
  });
  if (
    goalNormalized.tooLarge ||
    goalNormalized.text.length > MAX_GOAL_OR_NOTES_LENGTH
  ) {
    return {
      ok: false,
      error: `Goal or notes must be ${MAX_GOAL_OR_NOTES_LENGTH} characters or fewer.`,
    };
  }
  const cleanGoal = sanitizeAiContextText(
    goalNormalized.text,
    MAX_GOAL_OR_NOTES_LENGTH
  );
  const goalOrNotes = cleanGoal.length > 0 ? cleanGoal : null;

  let toneRaw = "warm";
  if (body.tone !== undefined && body.tone !== null) {
    if (typeof body.tone !== "string") {
      return { ok: false, error: "Please select a valid message tone." };
    }
    const trimmedTone = body.tone.trim();
    if (trimmedTone.length > 0) {
      toneRaw = trimmedTone;
    }
  }
  if (!ALLOWED_TONE_SET.has(toneRaw)) {
    return { ok: false, error: "Please select a valid message tone." };
  }

  let leadId: string | null = null;
  if (body.leadId !== undefined && body.leadId !== null && body.leadId !== "") {
    if (!isValidUuid(body.leadId)) {
      return { ok: false, error: "Invalid lead identifier." };
    }
    leadId = body.leadId.trim();
  }

  const leadSource =
    sanitizeAiContextText(
      typeof body.leadSource === "string" ? body.leadSource : "other",
      MAX_AI_META_LENGTH
    ) || "other";
  const leadStatus =
    sanitizeAiContextText(
      typeof body.leadStatus === "string" ? body.leadStatus : "new",
      MAX_AI_META_LENGTH
    ) || "new";

  if (
    body.previousDraft !== undefined &&
    body.previousDraft !== null &&
    typeof body.previousDraft !== "string"
  ) {
    return { ok: false, error: "Previous draft format is invalid." };
  }
  if (
    typeof body.previousDraft === "string" &&
    body.previousDraft.length > 2500
  ) {
    return {
      ok: false,
      error: "Previous draft text is too large. Please generate a fresh draft.",
    };
  }
  const cleanPrevious =
    typeof body.previousDraft === "string"
      ? sanitizeAiContextText(body.previousDraft, MAX_AI_PREV_DRAFT_LEN)
      : "";

  return {
    ok: true,
    data: {
      leadName,
      gymName,
      goalOrNotes,
      tone: toneRaw as AiMessageTone,
      leadId,
      leadSource,
      leadStatus,
      previousDraft: cleanPrevious.length > 0 ? cleanPrevious : null,
    },
  };
}

/**
 * POST /api/generate-draft
 * Verifies Supabase Bearer JWT, validates and sanitizes gym lead fields,
 * enforces rate limits and workspace AI quotas, and calls Gemini strictly on the server.
 */
export async function POST(request: NextRequest) {
  try {
    const supabaseUrl =
      process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey =
      process.env.SUPABASE_ANON_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      return jsonResponse(
        { error: "Authentication service is temporarily unavailable." },
        503
      );
    }

    const token = extractBearerToken(request);
    if (!token) {
      return jsonResponse(
        { error: "Unauthorized. Missing or invalid bearer token." },
        401
      );
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });

    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData?.user) {
      return jsonResponse(
        { error: "Unauthorized. Your session is invalid or expired." },
        401
      );
    }

    const userId = userData.user.id;

    let rawText = "";
    try {
      rawText = await request.text();
    } catch {
      return jsonResponse({ error: "Unable to read request body." }, 400);
    }

    if (!rawText || rawText.length > MAX_REQUEST_BODY_CHARS) {
      return jsonResponse(
        {
          error: !rawText
            ? "Request body cannot be empty."
            : "Request payload exceeds maximum allowed size.",
        },
        400
      );
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawText);
    } catch {
      return jsonResponse({ error: "Request body must be valid JSON." }, 400);
    }

    const validation = validateGenerateDraftPayload(parsedJson);
    if (!validation.ok) {
      return jsonResponse({ error: validation.error }, 400);
    }

    const { data: membership } = await supabase
      .from("memberships")
      .select("organization_id")
      .eq("user_id", userId)
      .limit(1)
      .maybeSingle();

    const orgId =
      typeof membership?.organization_id === "string"
        ? membership.organization_id
        : null;

    const burstCheck = checkAiBurstRateLimit(userId, orgId ?? userId);
    if (!burstCheck.allowed) {
      return jsonResponse(
        {
          error:
            burstCheck.message ??
            "Too many draft requests in a short period. Please wait a moment and try again.",
        },
        429
      );
    }

    let usageSummary: AiUsageSummary | undefined;
    let verifiedLeadId: string | null = null;
    let resolvedSource = validation.data.leadSource;
    let resolvedStatus = validation.data.leadStatus;

    if (orgId) {
      const [quota, dbBurst] = await Promise.all([
        checkAiGenerationQuota(supabase, orgId),
        checkRecentAiBurstInDb(supabase, orgId, userId),
      ]);
      usageSummary = toSafeUsageSummary(quota);

      if (!dbBurst.allowed) {
        return jsonResponse(
          {
            error:
              dbBurst.message ??
              "You have generated several drafts in a short period. Please wait a moment and try again.",
            usage: usageSummary,
          },
          429
        );
      }

      if (!quota.allowed) {
        return jsonResponse(
          {
            error:
              quota.reasonIfBlocked ??
              "Your workspace has reached its AI message allowance for this period.",
            usage: usageSummary,
          },
          429
        );
      }

      if (validation.data.leadId) {
        const { data: leadRow, error: leadError } = await supabase
          .from("leads")
          .select("id, source, status")
          .eq("id", validation.data.leadId)
          .eq("organization_id", orgId)
          .limit(1)
          .maybeSingle();

        if (leadError) {
          return jsonResponse(
            {
              error: "Unable to verify selected lead right now. Please try again.",
              usage: usageSummary,
            },
            500
          );
        }

        if (!leadRow) {
          return jsonResponse(
            {
              error: "Selected lead was not found in your workspace.",
              usage: usageSummary,
            },
            404
          );
        }

        verifiedLeadId = leadRow.id;
        if (typeof leadRow.source === "string" && leadRow.source.trim()) {
          resolvedSource =
            sanitizeAiContextText(leadRow.source, MAX_AI_META_LENGTH) ||
            resolvedSource;
        }
        if (typeof leadRow.status === "string" && leadRow.status.trim()) {
          resolvedStatus =
            sanitizeAiContextText(leadRow.status, MAX_AI_META_LENGTH) ||
            resolvedStatus;
        }
      }
    }

    const generation = await generateWhatsAppFollowupDraft(
      {
        gymName: validation.data.gymName,
        leadName: validation.data.leadName,
        leadSource: resolvedSource,
        leadStatus: resolvedStatus,
        leadNotes: validation.data.goalOrNotes,
        interests: null,
        tone: validation.data.tone,
        previousDraft: validation.data.previousDraft,
      },
      { model: ENDPOINT_GEMINI_MODEL }
    );

    if (!generation.ok) {
      const errorStatus = generation.code === "NOT_CONFIGURED" ? 503 : 502;
      return jsonResponse(
        {
          error: generation.error,
          usage: usageSummary,
        },
        errorStatus
      );
    }

    if (orgId && verifiedLeadId) {
      const recorded = await recordAiGenerationUsage(supabase, {
        organizationId: orgId,
        userId,
        leadId: verifiedLeadId,
        feature: "followup_message",
        model: generation.model,
        promptTokens: generation.promptTokens,
        outputTokens: generation.outputTokens,
        totalTokens: generation.totalTokens,
      });

      if (recorded) {
        usageSummary = toSafeUsageSummary(
          await checkAiGenerationQuota(supabase, orgId)
        );
      }
    }

    return jsonResponse(
      {
        draft: generation.message,
        ...(usageSummary ? { usage: usageSummary } : {}),
        hasMinimalContext: !validation.data.goalOrNotes,
      },
      200
    );
  } catch {
    return jsonResponse(
      {
        error: "Unable to generate a follow-up draft right now. Please try again.",
      },
      500
    );
  }
}

export async function GET() {
  return methodNotAllowed();
}

export async function PUT() {
  return methodNotAllowed();
}

export async function PATCH() {
  return methodNotAllowed();
}

export async function DELETE() {
  return methodNotAllowed();
}
