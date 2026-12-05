import {
  AlertCircle,
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  Megaphone,
  TrendingUp,
  Users,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge";
import {
  formatAnalyticsPercent,
  type DashboardAnalytics,
} from "./analytics";

interface AnalyticsPanelProps {
  analytics: DashboardAnalytics;
  hasError?: boolean;
}

function getRatioPercent(count: number, total: number): number {
  if (total <= 0 || count <= 0) {
    return 0;
  }
  return Math.min(100, Math.round((count / total) * 1000) / 10);
}

/** Compact 4-card KPI strip summarizing organization lead and follow-up health. */
export function AnalyticsKpiStrip({
  analytics,
  hasError = false,
}: AnalyticsPanelProps) {
  if (hasError) {
    return (
      <div
        role="alert"
        className="glass-panel flex items-center gap-2.5 rounded-2xl border border-red-400/35 bg-red-500/10 px-4 py-3 text-xs text-red-200"
      >
        <AlertCircle
          className="h-4 w-4 shrink-0 text-red-300"
          aria-hidden="true"
        />
        <span>Unable to load summary metrics right now. Please refresh.</span>
      </div>
    );
  }

  const cards = [
    {
      label: "Total Leads",
      value: String(analytics.totalLeads),
      subtext: `${analytics.leadsThisMonth} added this month`,
      icon: Users,
      iconClass: "border-sky-400/25 bg-sky-500/10 text-sky-300",
    },
    {
      label: "Trials Booked",
      value: String(analytics.trialBookedLeads),
      subtext: `${analytics.contactedLeads} currently contacted`,
      icon: CalendarCheck,
      iconClass: "border-amber-400/25 bg-amber-500/10 text-amber-300",
    },
    {
      label: "Conversion Rate",
      value: formatAnalyticsPercent(analytics.conversionRate),
      subtext: `${analytics.joinedLeads} ${analytics.joinedLeads === 1 ? "member" : "members"} joined`,
      icon: TrendingUp,
      iconClass: "border-emerald-400/25 bg-emerald-500/10 text-emerald-300",
    },
    {
      label: "Follow-up Completion",
      value: formatAnalyticsPercent(analytics.followupCompletionRate),
      subtext:
        analytics.overdueFollowups > 0
          ? `${analytics.completedFollowups}/${analytics.totalFollowups} done · ${analytics.overdueFollowups} overdue`
          : `${analytics.completedFollowups}/${analytics.totalFollowups} completed`,
      icon: CheckCircle2,
      iconClass: "border-indigo-400/25 bg-indigo-500/10 text-indigo-300",
      highlightSubtext: analytics.overdueFollowups > 0,
    },
  ];

  return (
    <section
      aria-label="Customer Analytics Summary"
      className="grid grid-cols-2 gap-4 lg:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="glass-panel rounded-2xl p-4 sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-medium text-slate-300">{card.label}</p>
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                  card.iconClass
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
              {card.value}
            </p>
            <p
              className={cn(
                "mt-1 text-xs",
                card.highlightSubtext ? "text-amber-300" : "text-slate-300"
              )}
            >
              {card.subtext}
            </p>
          </div>
        );
      })}
    </section>
  );
}

/** Full-width breakdown of pipeline conversion stages and top lead acquisition sources. */
export function AnalyticsBreakdownPanel({
  analytics,
  hasError = false,
}: AnalyticsPanelProps) {
  const stageRows = [
    {
      label: "New",
      count: analytics.newLeads,
      barClass: "bg-sky-400",
      dotClass: "bg-sky-400",
    },
    {
      label: "Contacted",
      count: analytics.contactedLeads,
      barClass: "bg-indigo-400",
      dotClass: "bg-indigo-400",
    },
    {
      label: "Trial Booked",
      count: analytics.trialBookedLeads,
      barClass: "bg-amber-400",
      dotClass: "bg-amber-400",
    },
    {
      label: "Joined",
      count: analytics.joinedLeads,
      barClass: "bg-emerald-400",
      dotClass: "bg-emerald-400",
    },
    {
      label: "Lost",
      count: analytics.lostLeads,
      barClass: "bg-slate-500",
      dotClass: "bg-slate-400",
    },
  ];

  const maxSourceCount = analytics.sourceBreakdown.reduce(
    (max, item) => Math.max(max, item.count),
    0
  );

  return (
    <section className="glass-panel rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/10 text-sky-300">
            <BarChart3 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold tracking-tight text-slate-50">
              Customer Analytics
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Organization-wide pipeline stages and acquisition channels.
            </p>
          </div>
        </div>
        <Badge variant="neutral">
          {analytics.totalLeads} {analytics.totalLeads === 1 ? "lead" : "leads"}
        </Badge>
      </div>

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
            Unable to load analytics breakdowns right now. Please refresh the
            page.
          </span>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Pipeline Stage Breakdown
              </h3>
              <span className="font-mono text-xs text-slate-400">
                {formatAnalyticsPercent(analytics.conversionRate)} joined
              </span>
            </div>

            <div className="mt-4 space-y-3.5">
              {stageRows.map((stage) => {
                const share = getRatioPercent(stage.count, analytics.totalLeads);
                return (
                  <div key={stage.label}>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="flex items-center gap-2 font-medium text-slate-200">
                        <span
                          className={cn("h-2 w-2 rounded-full", stage.dotClass)}
                          aria-hidden="true"
                        />
                        {stage.label}
                      </span>
                      <span className="font-mono text-slate-200">
                        {stage.count}{" "}
                        <span className="text-slate-400">
                          ({formatAnalyticsPercent(share)})
                        </span>
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800/90">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          stage.barClass
                        )}
                        style={{ width: `${share}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {analytics.totalLeads === 0 && (
              <p className="mt-4 text-xs text-slate-400">
                Add your first lead to populate pipeline stage progress.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
                <Megaphone
                  className="h-3.5 w-3.5 text-sky-300"
                  aria-hidden="true"
                />
                Top Lead Sources
              </h3>
              <span className="font-mono text-xs text-slate-400">
                {analytics.joinedLeads} converted
              </span>
            </div>

            {analytics.totalLeads === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-800 bg-slate-950/45 px-4 py-8 text-center text-xs text-slate-400">
                Lead source performance will appear once enquiries are logged.
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {analytics.sourceBreakdown.map((source) => {
                  const barWidth = getRatioPercent(source.count, maxSourceCount);
                  return (
                    <div
                      key={source.value}
                      className={cn(source.count === 0 && "opacity-60")}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-200">
                          {source.label}
                        </span>
                        <span className="font-mono text-slate-200">
                          {source.count}{" "}
                          {source.count === 1 ? "lead" : "leads"}
                          <span className="text-slate-400"> · </span>
                          <span className="text-emerald-300">
                            {source.joinedCount} joined
                          </span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800/90">
                        <div
                          className="h-full rounded-full bg-sky-400/85 transition-all"
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
