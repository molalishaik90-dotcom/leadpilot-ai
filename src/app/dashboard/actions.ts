"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { generateWhatsAppFollowupDraft } from "@/lib/ai/followup-generator";
import {
  checkAiGenerationQuota,
  checkRecentAiBurstInDb,
  getOrganizationPlanConfig,
  recordAiGenerationUsage,
  toSafeUsageSummary,
} from "@/lib/ai/usage";
import {
  MAX_AI_GYM_NAME_LENGTH,
  MAX_AI_INTERESTS_LEN,
  MAX_AI_LEAD_NAME_LENGTH,
  MAX_AI_LEAD_NOTES_LENGTH,
  MAX_AI_META_LENGTH,
  MAX_AI_PREV_DRAFT_LEN,
  sanitizeAiContextText,
} from "@/lib/security/input";
import { checkAiBurstRateLimit } from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";
import {
  isValidLeadStatus,
  isValidUuid,
  validateAiFollowupRequest,
  validateFollowupInput,
  validateFollowupScheduleInput,
  validateLeadInput,
  type AddFollowupActionState,
  type AddLeadActionState,
  type EditFollowupActionState,
  type EditLeadActionState,
  type FollowupMutationResult,
  type GenerateFollowupDraftResult,
  type LeadMutationResult,
} from "./types";

type AuthWorkspaceContext =
  | {
    ok: true;
    supabase: Awaited<ReturnType<typeof createClient>>;
    userId: string;
    orgId: string;
  }
  | { ok: false; error: string };

async function requireUserAndOrg(): Promise<AuthWorkspaceContext> {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    redirect("/login");
  }

  const { data: membership, error: membershipError } = await supabase
    .from("memberships")
    .select("organization_id")
    .eq("user_id", userData.user.id)
    .limit(1)
    .maybeSingle();

  if (membershipError) {
    return {
      ok: false,
      error: "Unable to verify your workspace right now. Please try again.",
    };
  }

  if (!membership?.organization_id) {
    redirect("/onboarding");
  }

  return {
    ok: true,
    supabase,
    userId: userData.user.id,
    orgId: membership.organization_id,
  };
}

/**
 * Server Action that validates fields, resolves organization_id from the
 * authenticated user's membership on the server, and inserts a new "new" lead.
 */
export async function addLeadAction(
  prevState: AddLeadActionState,
  formData: FormData
): Promise<AddLeadActionState> {
  const auth = await requireUserAndOrg();
  if (!auth.ok) {
    return {
      error: auth.error,
      success: null,
      submissionId: prevState.submissionId,
    };
  }

  const validation = validateLeadInput(formData);
  if (!validation.ok) {
    return {
      error: validation.error,
      success: null,
      submissionId: prevState.submissionId,
    };
  }

  const [planResult, leadCountResult] = await Promise.all([
    getOrganizationPlanConfig(auth.supabase, auth.orgId),
    auth.supabase
      .from("leads")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", auth.orgId),
  ]);

  if (!planResult.ok) {
    return {
      error: planResult.error,
      success: null,
      submissionId: prevState.submissionId,
    };
  }

  if (leadCountResult.error || typeof leadCountResult.count !== "number") {
    return {
      error: "Unable to verify your workspace lead limit right now. Please try again.",
      success: null,
      submissionId: prevState.submissionId,
    };
  }

  if (leadCountResult.count >= planResult.plan.maxLeads) {
    return {
      error: `You have reached the ${planResult.plan.name} plan limit of ${planResult.plan.maxLeads} leads. Upgrade your plan to add more leads.`,
      success: null,
      submissionId: prevState.submissionId,
    };
  }

  let insertFailed = false;

  try {
    const { error: insertError } = await auth.supabase.from("leads").insert({
      organization_id: auth.orgId,
      name: validation.data.name,
      phone: validation.data.phone,
      source: validation.data.source,
      notes: validation.data.notes,
      status: "new",
      created_by: auth.userId,
    });

    if (insertError) {
      insertFailed = true;
    }
  } catch {
    insertFailed = true;
  }

  if (insertFailed) {
    return {
      error: "Unable to add this lead right now. Please try again.",
      success: null,
      submissionId: prevState.submissionId,
    };
  }

  revalidatePath("/dashboard");

  return {
    error: null,
    success: "Lead added.",
    submissionId: prevState.submissionId + 1,
  };
}

/** Updates a lead's status within the authenticated user's organization. */
export async function updateLeadStatusAction(
  leadId: string,
  status: string
): Promise<LeadMutationResult> {
  const auth = await requireUserAndOrg();
  if (!auth.ok) {
    return { ok: false, error: auth.error };
  }

  if (!isValidUuid(leadId)) {
    return { ok: false, error: "Invalid lead selection." };
  }

  const normalizedStatus = typeof status === "string" ? status.trim() : "";
  if (!isValidLeadStatus(normalizedStatus)) {
    return { ok: false, error: "Please select a valid status." };
  }

  let updateFailed = false;
  let updatedCount = 0;

  try {
    const { data, error } = await auth.supabase
      .from("leads")
      .update({ status: normalizedStatus })
      .eq("id", leadId)
      .eq("organization_id", auth.orgId)
      .select("id");

    if (error) {
      updateFailed = true;
    } else {
      updatedCount = data?.length ?? 0;
    }
  } catch {
    updateFailed = true;
  }

  if (updateFailed || updatedCount === 0) {
    return {
      ok: false,
      error: "Unable to update lead status right now. Please try again.",
    };
  }

  revalidatePath("/dashboard");
  return { ok: true };
}

/** Updates editable fields (name, phone, source, notes) of an organization lead. */
export async function updateLeadAction(
  _prevState: EditLeadActionState,
  formData: FormData
): Promise<EditLeadActionState> {
  const auth = await requireUserAndOrg();
  if (!auth.ok) {
    return { error: auth.error, success: false };
  }

  const rawLeadId = formData.get("leadId");
  if (!isValidUuid(rawLeadId)) {
    return { error: "Invalid lead selection.", success: false };
  }
  const leadId = rawLeadId.trim();

  const validation = validateLeadInput(formData);
  if (!validation.ok) {
    return { error: validation.error, success: false };
  }

  let updateFailed = false;
  let updatedCount = 0;

  try {
    const { data, error } = await auth.supabase
      .from("leads")
      .update({
        name: validation.data.name,
        phone: validation.data.phone,
        source: validation.data.source,
        notes: validation.data.notes,
      })
      .eq("id", leadId)
      .eq("organization_id", auth.orgId)
      .select("id");

    if (error) {
      updateFailed = true;
    } else {
      updatedCount = data?.length ?? 0;
    }
  } catch {
    updateFailed = true;
  }

  if (updateFailed || updatedCount === 0) {
    return {
      error: "Unable to save changes to this lead right now. Please try again.",
      success: false,
    };
  }

  revalidatePath("/dashboard");
  return { error: null, success: true };
}

/** Deletes a lead belonging to the authenticated user's organization. */
export async function deleteLeadAction(
  leadId: string
): Promise<LeadMutationResult> {
  const auth = await requireUserAndOrg();
  if (!auth.ok) {
    return { ok: false, error: auth.error };
  }

  if (!isValidUuid(leadId)) {
    return { ok: false, error: "Invalid lead selection." };
  }

  let deleteFailed = false;
  let deletedCount = 0;

  try {
    const { data, error } = await auth.supabase
      .from("leads")
      .delete()
      .eq("id", leadId)
      .eq("organization_id", auth.orgId)
      .select("id");

    if (error) {
      deleteFailed = true;
    } else {
      deletedCount = data?.length ?? 0;
    }
  } catch {
    deleteFailed = true;
  }

  if (deleteFailed || deletedCount === 0) {
    return {
      ok: false,
      error: "Unable to delete this lead right now. Please try again.",
    };
  }

  revalidatePath("/dashboard");
  return { ok: true };
}

/**
 * Creates a follow-up reminder for a lead owned by the user's organization,
 * interpreting the form date/time as Asia/Kolkata and storing UTC timestamptz.
 */
export async function createFollowupAction(
  prevState: AddFollowupActionState,
  formData: FormData
): Promise<AddFollowupActionState> {
  const auth = await requireUserAndOrg();
  if (!auth.ok) {
    return {
      error: auth.error,
      success: null,
      submissionId: prevState.submissionId,
    };
  }

  const validation = validateFollowupInput(formData);
  if (!validation.ok) {
    return {
      error: validation.error,
      success: null,
      submissionId: prevState.submissionId,
    };
  }

  const { data: leadMatch, error: leadCheckError } = await auth.supabase
    .from("leads")
    .select("id")
    .eq("id", validation.data.leadId)
    .eq("organization_id", auth.orgId)
    .limit(1)
    .maybeSingle();

  if (leadCheckError) {
    return {
      error: "Unable to verify the selected lead right now. Please try again.",
      success: null,
      submissionId: prevState.submissionId,
    };
  }

  if (!leadMatch) {
    return {
      error: "Selected lead was not found in your workspace.",
      success: null,
      submissionId: prevState.submissionId,
    };
  }

  let insertFailed = false;

  try {
    const { error: insertError } = await auth.supabase
      .from("followups")
      .insert({
        organization_id: auth.orgId,
        lead_id: validation.data.leadId,
        due_at: validation.data.dueAtUtc,
        note: validation.data.note,
        is_done: false,
        completed_at: null,
        created_by: auth.userId,
      });

    if (insertError) {
      insertFailed = true;
    }
  } catch {
    insertFailed = true;
  }

  if (insertFailed) {
    return {
      error: "Unable to save this reminder right now. Please try again.",
      success: null,
      submissionId: prevState.submissionId,
    };
  }

  revalidatePath("/dashboard");

  return {
    error: null,
    success: "Reminder scheduled.",
    submissionId: prevState.submissionId + 1,
  };
}

/** Marks an active reminder in the user's organization as completed. */
export async function completeFollowupAction(
  followupId: string
): Promise<FollowupMutationResult> {
  const auth = await requireUserAndOrg();
  if (!auth.ok) {
    return { ok: false, error: auth.error };
  }

  if (!isValidUuid(followupId)) {
    return { ok: false, error: "Invalid reminder selection." };
  }

  let updateFailed = false;
  let updatedCount = 0;

  try {
    const { data, error } = await auth.supabase
      .from("followups")
      .update({
        is_done: true,
        completed_at: new Date().toISOString(),
      })
      .eq("id", followupId)
      .eq("organization_id", auth.orgId)
      .eq("is_done", false)
      .select("id");

    if (error) {
      updateFailed = true;
    } else {
      updatedCount = data?.length ?? 0;
    }
  } catch {
    updateFailed = true;
  }

  if (updateFailed || updatedCount === 0) {
    return {
      ok: false,
      error: "Unable to complete this reminder right now. Please try again.",
    };
  }

  revalidatePath("/dashboard");
  return { ok: true };
}

/** Reschedules date/time (IST) and updates the note of a pending reminder. */
export async function updateFollowupAction(
  _prevState: EditFollowupActionState,
  formData: FormData
): Promise<EditFollowupActionState> {
  const auth = await requireUserAndOrg();
  if (!auth.ok) {
    return { error: auth.error, success: false };
  }

  const rawFollowupId = formData.get("followupId");
  if (!isValidUuid(rawFollowupId)) {
    return { error: "Invalid reminder selection.", success: false };
  }
  const followupId = rawFollowupId.trim();

  const validation = validateFollowupScheduleInput(formData);
  if (!validation.ok) {
    return { error: validation.error, success: false };
  }

  let updateFailed = false;
  let updatedCount = 0;

  try {
    const { data, error } = await auth.supabase
      .from("followups")
      .update({
        due_at: validation.data.dueAtUtc,
        note: validation.data.note,
      })
      .eq("id", followupId)
      .eq("organization_id", auth.orgId)
      .eq("is_done", false)
      .select("id");

    if (error) {
      updateFailed = true;
    } else {
      updatedCount = data?.length ?? 0;
    }
  } catch {
    updateFailed = true;
  }

  if (updateFailed || updatedCount === 0) {
    return {
      error:
        "Unable to update this reminder right now. It may have been completed or removed.",
      success: false,
    };
  }

  revalidatePath("/dashboard");
  return { error: null, success: true };
}

/** Deletes a pending reminder belonging to the authenticated user's organization. */
export async function deleteFollowupAction(
  followupId: string
): Promise<FollowupMutationResult> {
  const auth = await requireUserAndOrg();
  if (!auth.ok) {
    return { ok: false, error: auth.error };
  }

  if (!isValidUuid(followupId)) {
    return { ok: false, error: "Invalid reminder selection." };
  }
  const normalizedId = followupId.trim();

  let deleteFailed = false;
  let deletedCount = 0;

  try {
    const { data, error } = await auth.supabase
      .from("followups")
      .delete()
      .eq("id", normalizedId)
      .eq("organization_id", auth.orgId)
      .eq("is_done", false)
      .select("id");

    if (error) {
      deleteFailed = true;
    } else {
      deletedCount = data?.length ?? 0;
    }
  } catch {
    deleteFailed = true;
  }

  if (deleteFailed || deletedCount === 0) {
    return {
      ok: false,
      error: "Unable to delete this reminder right now. Please try again.",
    };
  }

  revalidatePath("/dashboard");
  return { ok: true };
}

/**
 * Generates a personalized WhatsApp follow-up draft for an organization's lead
 * using Gemini API strictly on the server with quota enforcement hooks.
 */
export async function generateFollowupDraftAction(rawInput: {
  leadId: string;
  tone?: string;
  interests?: string;
  previousDraft?: string;
}): Promise<GenerateFollowupDraftResult> {
  const auth = await requireUserAndOrg();
  if (!auth.ok) {
    return { ok: false, error: auth.error, errorCode: "API_ERROR" };
  }

  const burstCheck = checkAiBurstRateLimit(auth.userId, auth.orgId);
  if (!burstCheck.allowed) {
    return {
      ok: false,
      error:
        burstCheck.message ??
        "Too many draft requests in a short period. Please wait a moment and try again.",
      errorCode: "RATE_LIMITED",
    };
  }

  const validation = validateAiFollowupRequest(rawInput);
  if (!validation.ok) {
    return {
      ok: false,
      error: validation.error,
      errorCode: "VALIDATION_ERROR",
    };
  }

  try {
    const [quota, dbBurst] = await Promise.all([
      checkAiGenerationQuota(auth.supabase, auth.orgId),
      checkRecentAiBurstInDb(auth.supabase, auth.orgId, auth.userId),
    ]);
    const usageSummary = toSafeUsageSummary(quota);

    if (!dbBurst.allowed) {
      return {
        ok: false,
        error:
          dbBurst.message ??
          "You have generated several drafts in a short period. Please wait a moment and try again.",
        errorCode: "RATE_LIMITED",
        usage: usageSummary,
      };
    }

    if (!quota.allowed) {
      return {
        ok: false,
        error:
          quota.reasonIfBlocked ??
          "Your workspace has reached its AI message allowance for this period.",
        errorCode: "QUOTA_EXCEEDED",
        usage: usageSummary,
      };
    }

    const [leadResult, orgResult] = await Promise.all([
      auth.supabase
        .from("leads")
        .select("id, name, source, status, notes")
        .eq("id", validation.data.leadId)
        .eq("organization_id", auth.orgId)
        .limit(1)
        .maybeSingle(),
      auth.supabase
        .from("organizations")
        .select("name")
        .eq("id", auth.orgId)
        .limit(1)
        .maybeSingle(),
    ]);

    if (leadResult.error) {
      return {
        ok: false,
        error: "Unable to load lead details right now. Please try again.",
        errorCode: "API_ERROR",
        usage: usageSummary,
      };
    }

    if (!leadResult.data) {
      return {
        ok: false,
        error: "Selected lead was not found in your workspace.",
        errorCode: "NOT_FOUND",
        usage: usageSummary,
      };
    }

    const lead = leadResult.data;
    const sanitizedNotes = sanitizeAiContextText(
      typeof lead.notes === "string" ? lead.notes : null,
      MAX_AI_LEAD_NOTES_LENGTH
    );
    const trimmedNotes = sanitizedNotes.length > 0 ? sanitizedNotes : null;
    const sanitizedInterests = sanitizeAiContextText(
      validation.data.interests,
      MAX_AI_INTERESTS_LEN
    );
    const sanitizedPreviousDraft = sanitizeAiContextText(
      validation.data.previousDraft,
      MAX_AI_PREV_DRAFT_LEN
    );
    const hasMinimalContext = !trimmedNotes && !sanitizedInterests;

    const generation = await generateWhatsAppFollowupDraft({
      gymName:
        sanitizeAiContextText(orgResult.data?.name ?? null, MAX_AI_GYM_NAME_LENGTH) ||
        null,
      leadName: sanitizeAiContextText(
        typeof lead.name === "string" ? lead.name : "",
        MAX_AI_LEAD_NAME_LENGTH
      ),
      leadSource:
        sanitizeAiContextText(
          typeof lead.source === "string" ? lead.source : "other",
          MAX_AI_META_LENGTH
        ) || "other",
      leadStatus:
        sanitizeAiContextText(
          typeof lead.status === "string" ? lead.status : "new",
          MAX_AI_META_LENGTH
        ) || "new",
      leadNotes: trimmedNotes,
      interests: sanitizedInterests.length > 0 ? sanitizedInterests : null,
      tone: validation.data.tone,
      previousDraft:
        sanitizedPreviousDraft.length > 0 ? sanitizedPreviousDraft : null,
    });

    if (!generation.ok) {
      return {
        ok: false,
        error: generation.error,
        errorCode: generation.code,
        usage: usageSummary,
        hasMinimalContext,
      };
    }

    const usageRecorded = await recordAiGenerationUsage(auth.supabase, {
      organizationId: auth.orgId,
      userId: auth.userId,
      leadId: lead.id,
      feature: "followup_message",
      model: generation.model,
      promptTokens: generation.promptTokens,
      outputTokens: generation.outputTokens,
      totalTokens: generation.totalTokens,
    });

    const latestUsage = usageRecorded
      ? toSafeUsageSummary(await checkAiGenerationQuota(auth.supabase, auth.orgId))
      : usageSummary;

    if (usageRecorded) {
      revalidatePath("/dashboard");
    }

    return {
      ok: true,
      draft: generation.message,
      usage: latestUsage,
      hasMinimalContext,
    };
  } catch {
    return {
      ok: false,
      error: "Unable to generate a follow-up draft right now. Please try again.",
      errorCode: "API_ERROR",
    };
  }
}
