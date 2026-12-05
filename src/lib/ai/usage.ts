import type { SupabaseClient } from "@supabase/supabase-js";
import type { AiUsageSummary } from "@/app/dashboard/types";
import { getPlanConfig, type PlanConfig } from "@/lib/plans";

export type ServerSupabaseClient = SupabaseClient;

export type AiUsageFeature = "followup_message";

const IST_OFFSET_MS = 19_800_000;

export interface AiUsageQuota {
  allowed: boolean;
  planTier: string;
  monthlyLimit: number | null;
  usedThisPeriod: number;
  remainingThisPeriod: number | null;
  resetsAtIso: string | null;
  reasonIfBlocked?: string;
}

export interface AiGenerationAuditContext {
  organizationId: string;
  userId: string;
  leadId: string;
  feature: AiUsageFeature;
  model: string;
  promptTokens: number | null;
  outputTokens: number | null;
  totalTokens: number | null;
}

export interface AiUsageStore {
  checkQuota(params: {
    supabase: ServerSupabaseClient;
    organizationId: string;
  }): Promise<AiUsageQuota>;
  recordUsage(params: {
    supabase: ServerSupabaseClient;
    usage: AiGenerationAuditContext;
  }): Promise<boolean>;
}

function getIstMonthBoundsUtc(referenceDate: Date = new Date()): {
  startOfMonthUtc: string;
  resetsAtUtc: string;
} {
  const istNow = new Date(referenceDate.getTime() + IST_OFFSET_MS);
  const year = istNow.getUTCFullYear();
  const monthIndex = istNow.getUTCMonth();

  const startMs = Date.UTC(year, monthIndex, 1, 0, 0, 0, 0) - IST_OFFSET_MS;
  const nextMonthMs =
    Date.UTC(year, monthIndex + 1, 1, 0, 0, 0, 0) - IST_OFFSET_MS;

  return {
    startOfMonthUtc: new Date(startMs).toISOString(),
    resetsAtUtc: new Date(nextMonthMs).toISOString(),
  };
}

function isMissingSchemaError(error: {
  code?: string;
  message?: string;
} | null): boolean {
  if (!error) {
    return false;
  }
  const code = error.code ?? "";
  const message = (error.message ?? "").toLowerCase();
  return (
    code === "42703" ||
    code === "42P01" ||
    code === "PGRST204" ||
    code === "PGRST205" ||
    message.includes("does not exist") ||
    message.includes("could not find")
  );
}

/**
 * Resolves the organization's subscription PlanConfig from public.organizations.
 * Falls back to the Free Trial config only if the `plan` column is not yet present.
 */
export async function getOrganizationPlanConfig(
  supabase: ServerSupabaseClient,
  organizationId: string
): Promise<{ ok: true; plan: PlanConfig } | { ok: false; error: string }> {
  try {
    const { data, error } = await supabase
      .from("organizations")
      .select("plan")
      .eq("id", organizationId)
      .limit(1)
      .maybeSingle();

    if (error) {
      if (isMissingSchemaError(error)) {
        return { ok: true, plan: getPlanConfig("free") };
      }
      return {
        ok: false,
        error: "Unable to verify your workspace plan right now. Please try again.",
      };
    }

    const planValue =
      typeof (data as { plan?: unknown } | null)?.plan === "string"
        ? ((data as { plan: string }).plan)
        : null;

    return { ok: true, plan: getPlanConfig(planValue) };
  } catch {
    return {
      ok: false,
      error: "Unable to verify your workspace plan right now. Please try again.",
    };
  }
}

async function getMonthlyAiUsageCount(
  supabase: ServerSupabaseClient,
  organizationId: string,
  startOfMonthUtc: string
): Promise<number> {
  try {
    const logsResult = await supabase
      .from("ai_usage_logs")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", organizationId)
      .gte("created_at", startOfMonthUtc);

    if (!logsResult.error && typeof logsResult.count === "number") {
      return Math.max(0, logsResult.count);
    }
  } catch {
    // Fall through cleanly if ai_usage_logs is not provisioned yet.
  }

  try {
    const orgUsageResult = await supabase
      .from("organizations")
      .select("ai_drafts_used")
      .eq("id", organizationId)
      .limit(1)
      .maybeSingle();

    const rawCount = (orgUsageResult.data as { ai_drafts_used?: unknown } | null)
      ?.ai_drafts_used;
    if (!orgUsageResult.error && typeof rawCount === "number") {
      return Math.max(0, rawCount);
    }
  } catch {
    // Fall through cleanly if ai_drafts_used column is not provisioned yet.
  }

  return 0;
}

const PLAN_USAGE_STORE: AiUsageStore = {
  async checkQuota({ supabase, organizationId }) {
    if (!supabase || !organizationId) {
      return {
        allowed: false,
        planTier: "free",
        monthlyLimit: getPlanConfig("free").maxAiDraftsPerMonth,
        usedThisPeriod: 0,
        remainingThisPeriod: 0,
        resetsAtIso: null,
        reasonIfBlocked: "Unable to verify workspace AI allowance.",
      };
    }

    const { startOfMonthUtc, resetsAtUtc } = getIstMonthBoundsUtc();
    const [planResult, usedThisPeriod] = await Promise.all([
      getOrganizationPlanConfig(supabase, organizationId),
      getMonthlyAiUsageCount(supabase, organizationId, startOfMonthUtc),
    ]);

    if (!planResult.ok) {
      const fallbackPlan = getPlanConfig("free");
      return {
        allowed: false,
        planTier: fallbackPlan.id,
        monthlyLimit: fallbackPlan.maxAiDraftsPerMonth,
        usedThisPeriod,
        remainingThisPeriod: 0,
        resetsAtIso: resetsAtUtc,
        reasonIfBlocked: planResult.error,
      };
    }

    const plan = planResult.plan;
    const monthlyLimit = plan.maxAiDraftsPerMonth;
    const remainingThisPeriod = Math.max(0, monthlyLimit - usedThisPeriod);
    const allowed = usedThisPeriod < monthlyLimit;

    return {
      allowed,
      planTier: plan.id,
      monthlyLimit,
      usedThisPeriod,
      remainingThisPeriod,
      resetsAtIso: resetsAtUtc,
      reasonIfBlocked: allowed
        ? undefined
        : `You have reached your ${plan.name} plan limit of ${monthlyLimit} AI drafts this month. Contact us to upgrade your plan.`,
    };
  },

  async recordUsage({ supabase, usage }) {
    if (!supabase || !usage.organizationId) {
      return false;
    }

    try {
      const { error } = await supabase.from("ai_usage_logs").insert({
        organization_id: usage.organizationId,
        user_id: usage.userId,
        lead_id: usage.leadId,
        feature: usage.feature,
        model: usage.model,
        prompt_tokens: usage.promptTokens,
        output_tokens: usage.outputTokens,
        total_tokens: usage.totalTokens,
      });
      if (!error) {
        return true;
      }

      if (isMissingSchemaError(error)) {
        const { data: orgRow, error: orgReadError } = await supabase
          .from("organizations")
          .select("ai_drafts_used")
          .eq("id", usage.organizationId)
          .limit(1)
          .maybeSingle();

        const currentCount = (
          orgRow as { ai_drafts_used?: unknown } | null
        )?.ai_drafts_used;
        if (!orgReadError && typeof currentCount === "number") {
          const { error: updateError } = await supabase
            .from("organizations")
            .update({ ai_drafts_used: Math.max(0, currentCount) + 1 })
            .eq("id", usage.organizationId);
          return !updateError;
        }
      }

      return false;
    } catch {
      // Non-fatal if usage logging table/column is not yet provisioned or RLS prevents write.
      return false;
    }
  },
};

/** Checks whether the organization has remaining AI follow-up generation quota. */
export async function checkAiGenerationQuota(
  supabase: ServerSupabaseClient,
  organizationId: string
): Promise<AiUsageQuota> {
  return PLAN_USAGE_STORE.checkQuota({ supabase, organizationId });
}

/** Records a completed AI generation event for monthly subscription metering. */
export async function recordAiGenerationUsage(
  supabase: ServerSupabaseClient,
  usage: AiGenerationAuditContext
): Promise<boolean> {
  return PLAN_USAGE_STORE.recordUsage({ supabase, usage });
}

/** Projected database burst check result across serverless instances. */
export interface DbAiBurstStatus {
  allowed: boolean;
  message?: string;
}

const DB_AI_BURST_WINDOW_MS = 60_000;
const DB_AI_BURST_MAX_REQUESTS = 6;

/**
 * Checks recent AI generations in ai_usage_logs over the past 60 seconds as a
 * durable cross-instance burst guard. Fails open cleanly if the log table is unavailable.
 */
export async function checkRecentAiBurstInDb(
  supabase: ServerSupabaseClient,
  organizationId: string,
  userId: string
): Promise<DbAiBurstStatus> {
  if (!supabase || !organizationId || !userId) {
    return { allowed: true };
  }

  try {
    const windowStartIso = new Date(
      Date.now() - DB_AI_BURST_WINDOW_MS
    ).toISOString();
    const { count, error } = await supabase
      .from("ai_usage_logs")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", organizationId)
      .eq("user_id", userId)
      .gte("created_at", windowStartIso);

    if (error || typeof count !== "number") {
      return { allowed: true };
    }

    if (count >= DB_AI_BURST_MAX_REQUESTS) {
      return {
        allowed: false,
        message:
          "You have generated several drafts in the last minute. Please wait a brief moment and try again.",
      };
    }

    return { allowed: true };
  } catch {
    return { allowed: true };
  }
}

/** Projects internal quota details into a safe client-facing summary DTO. */
export function toSafeUsageSummary(quota: AiUsageQuota): AiUsageSummary {
  return {
    planTier: quota.planTier,
    monthlyLimit: quota.monthlyLimit,
    usedThisPeriod: quota.usedThisPeriod,
    remainingThisPeriod: quota.remainingThisPeriod,
  };
}
