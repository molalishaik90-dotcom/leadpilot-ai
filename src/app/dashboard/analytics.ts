import {
  LEAD_SOURCE_OPTIONS,
  parseUtcTimestampMs,
  getKolkataDayBoundsUtc,
  type LeadSource,
} from "./types";

const IST_OFFSET_MS = 19_800_000;

export interface AnalyticsLeadRecord {
  status: string | null;
  source: string | null;
  created_at: string | null;
}

export interface AnalyticsFollowupRecord {
  is_done: boolean | null;
  due_at: string | null;
}

export interface SourceBreakdownItem {
  value: LeadSource;
  label: string;
  count: number;
  joinedCount: number;
}

export interface DashboardAnalytics {
  totalLeads: number;
  newLeads: number;
  contactedLeads: number;
  trialBookedLeads: number;
  joinedLeads: number;
  lostLeads: number;
  conversionRate: number;
  leadsThisMonth: number;
  sourceBreakdown: SourceBreakdownItem[];
  totalFollowups: number;
  completedFollowups: number;
  overdueFollowups: number;
  followupCompletionRate: number;
}

function getIstYearMonth(utcMs: number): string {
  const istShifted = new Date(utcMs + IST_OFFSET_MS);
  const year = istShifted.getUTCFullYear();
  const month = String(istShifted.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function safePercent(numerator: number, denominator: number): number {
  if (denominator <= 0 || numerator <= 0) {
    return 0;
  }
  const raw = (numerator / denominator) * 100;
  return Number.isFinite(raw) ? Math.round(raw * 10) / 10 : 0;
}

/** Formats a percentage cleanly (e.g. 0 -> "0%", 25 -> "25%", 33.3 -> "33.3%"). */
export function formatAnalyticsPercent(value: number): string {
  if (!Number.isFinite(value) || value <= 0) {
    return "0%";
  }
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}%` : `${rounded.toFixed(1)}%`;
}

/**
 * Computes organization-wide lead conversion and follow-up analytics in IST,
 * safely returning 0 / 0% when tables are empty.
 */
export function computeDashboardAnalytics(
  leads: AnalyticsLeadRecord[],
  followups: AnalyticsFollowupRecord[],
  referenceDate: Date = new Date()
): DashboardAnalytics {
  const currentIstYearMonth = getIstYearMonth(referenceDate.getTime());
  const { startOfTodayMs } = getKolkataDayBoundsUtc(referenceDate);

  let newLeads = 0;
  let contactedLeads = 0;
  let trialBookedLeads = 0;
  let joinedLeads = 0;
  let lostLeads = 0;
  let leadsThisMonth = 0;

  const sourceStats = new Map<LeadSource, { count: number; joinedCount: number }>();
  for (const option of LEAD_SOURCE_OPTIONS) {
    sourceStats.set(option.value, { count: 0, joinedCount: 0 });
  }

  for (const lead of leads) {
    const status = typeof lead.status === "string" ? lead.status.trim() : "";
    const isJoined = status === "joined";

    switch (status) {
      case "new":
        newLeads += 1;
        break;
      case "contacted":
        contactedLeads += 1;
        break;
      case "trial_booked":
        trialBookedLeads += 1;
        break;
      case "joined":
        joinedLeads += 1;
        break;
      case "lost":
        lostLeads += 1;
        break;
      default:
        break;
    }

    if (lead.created_at) {
      const createdMs = parseUtcTimestampMs(lead.created_at);
      if (
        !Number.isNaN(createdMs) &&
        getIstYearMonth(createdMs) === currentIstYearMonth
      ) {
        leadsThisMonth += 1;
      }
    }

    const rawSource = typeof lead.source === "string" ? lead.source.trim() : "";
    const bucketKey: LeadSource = sourceStats.has(rawSource as LeadSource)
      ? (rawSource as LeadSource)
      : "other";
    const entry = sourceStats.get(bucketKey);
    if (entry) {
      entry.count += 1;
      if (isJoined) {
        entry.joinedCount += 1;
      }
    }
  }

  const totalLeads = leads.length;
  const sourceBreakdown: SourceBreakdownItem[] = LEAD_SOURCE_OPTIONS.map(
    (option) => {
      const stats = sourceStats.get(option.value) ?? {
        count: 0,
        joinedCount: 0,
      };
      return {
        value: option.value,
        label: option.label,
        count: stats.count,
        joinedCount: stats.joinedCount,
      };
    }
  ).sort((a, b) => {
    if (b.count !== a.count) {
      return b.count - a.count;
    }
    return b.joinedCount - a.joinedCount;
  });

  let completedFollowups = 0;
  let overdueFollowups = 0;

  for (const followup of followups) {
    if (followup.is_done) {
      completedFollowups += 1;
      continue;
    }

    if (followup.due_at) {
      const dueMs = parseUtcTimestampMs(followup.due_at);
      if (!Number.isNaN(dueMs) && dueMs < startOfTodayMs) {
        overdueFollowups += 1;
      }
    }
  }

  const totalFollowups = followups.length;

  return {
    totalLeads,
    newLeads,
    contactedLeads,
    trialBookedLeads,
    joinedLeads,
    lostLeads,
    conversionRate: safePercent(joinedLeads, totalLeads),
    leadsThisMonth,
    sourceBreakdown,
    totalFollowups,
    completedFollowups,
    overdueFollowups,
    followupCompletionRate: safePercent(completedFollowups, totalFollowups),
  };
}
