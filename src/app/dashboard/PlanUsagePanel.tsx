"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Crown,
  Mail,
  MessageSquareText,
  Users,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge";
import { ActionButton } from "@/components/ui/ButtonLink";
import { LEGAL_SUPPORT_EMAIL } from "@/lib/legal";
import { PAID_UPGRADE_PLANS, getPlanConfig } from "@/lib/plans";

interface PlanUsagePanelProps {
  planId: string | null | undefined;
  leadsUsed: number;
  aiDraftsUsed: number;
  hasError?: boolean;
}

function getUsagePercent(used: number, limit: number): number {
  if (limit <= 0 || used <= 0) {
    return 0;
  }
  return Math.min(100, Math.round((used / limit) * 1000) / 10);
}

function getBarColorClass(percent: number, defaultClass: string): string {
  if (percent >= 100) {
    return "bg-red-400";
  }
  if (percent >= 80) {
    return "bg-amber-400";
  }
  return defaultClass;
}

/**
 * Displays the organization's active subscription plan, Leads & monthly AI Draft
 * usage bars, and an expandable tier comparison view with upgrade guidance.
 */
export function PlanUsagePanel({
  planId,
  leadsUsed,
  aiDraftsUsed,
  hasError = false,
}: PlanUsagePanelProps) {
  const [showComparePlans, setShowComparePlans] = useState(false);

  const currentPlan = getPlanConfig(planId);
  const safeLeadsUsed = Math.max(0, leadsUsed);
  const safeAiUsed = Math.max(0, aiDraftsUsed);

  const leadsPercent = getUsagePercent(safeLeadsUsed, currentPlan.maxLeads);
  const aiPercent = getUsagePercent(
    safeAiUsed,
    currentPlan.maxAiDraftsPerMonth
  );

  const leadsRemaining = Math.max(0, currentPlan.maxLeads - safeLeadsUsed);
  const aiRemaining = Math.max(
    0,
    currentPlan.maxAiDraftsPerMonth - safeAiUsed
  );

  return (
    <section className="glass-panel rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-500/10 text-indigo-300">
            <Crown className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg font-bold tracking-tight text-slate-50">
                Subscription &amp; Usage
              </h2>
              <Badge variant="accent">{currentPlan.name}</Badge>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              {currentPlan.priceLabel} · {currentPlan.tagline}
            </p>
          </div>
        </div>

        <ActionButton
          type="button"
          variant="secondary"
          aria-expanded={showComparePlans}
          onClick={() => setShowComparePlans((prev) => !prev)}
          className="min-h-9 px-3.5 py-1.5 text-xs"
        >
          {showComparePlans ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              Hide Plans
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              Compare Plans
            </>
          )}
        </ActionButton>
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
            Unable to load full plan usage details right now. Please refresh the
            page.
          </span>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-1.5 font-medium text-slate-200">
                <Users className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                Leads Used
              </span>
              <span className="font-mono text-slate-200">
                {safeLeadsUsed} / {currentPlan.maxLeads}
              </span>
            </div>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  getBarColorClass(leadsPercent, "bg-sky-400")
                )}
                style={{ width: `${leadsPercent}%` }}
              />
            </div>
            <p
              className={cn(
                "mt-2 text-xs",
                leadsRemaining === 0 ? "text-red-300" : "text-slate-400"
              )}
            >
              {leadsRemaining === 0
                ? "Lead limit reached — upgrade your plan to add more leads."
                : `${leadsRemaining} ${leadsRemaining === 1 ? "lead" : "leads"} remaining on ${currentPlan.name}.`}
            </p>
          </div>

          <div className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-1.5 font-medium text-slate-200">
                <MessageSquareText
                  className="h-3.5 w-3.5 text-emerald-300"
                  aria-hidden="true"
                />
                AI Drafts This Month
              </span>
              <span className="font-mono text-slate-200">
                {safeAiUsed} / {currentPlan.maxAiDraftsPerMonth}
              </span>
            </div>
            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  getBarColorClass(aiPercent, "bg-emerald-400")
                )}
                style={{ width: `${aiPercent}%` }}
              />
            </div>
            <p
              className={cn(
                "mt-2 text-xs",
                aiRemaining === 0 ? "text-red-300" : "text-slate-400"
              )}
            >
              {aiRemaining === 0
                ? "Monthly AI draft limit reached — upgrade for higher monthly allowance."
                : `${aiRemaining} AI ${aiRemaining === 1 ? "draft" : "drafts"} remaining this month.`}
            </p>
          </div>
        </div>
      )}

      {showComparePlans && (
        <div className="mt-5 space-y-4 border-t border-slate-800/80 pt-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {PAID_UPGRADE_PLANS.map((tier) => {
              const isCurrent = tier.id === currentPlan.id;
              return (
                <article
                  key={tier.id}
                  className={cn(
                    "flex flex-col justify-between rounded-xl border p-4",
                    isCurrent
                      ? "border-emerald-400/40 bg-emerald-500/10"
                      : tier.highlighted
                        ? "border-sky-400/40 bg-slate-950/85"
                        : "border-slate-800/90 bg-slate-950/60"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-slate-50">
                        {tier.name}
                      </h3>
                      {isCurrent ? (
                        <Badge variant="emerald">Current Plan</Badge>
                      ) : (
                        tier.badge && <Badge variant="accent">{tier.badge}</Badge>
                      )}
                    </div>

                    <p className="mt-2 font-display text-2xl font-extrabold text-slate-50">
                      {tier.priceLabel}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      {tier.tagline}
                    </p>

                    <ul className="mt-4 space-y-2 text-xs text-slate-200">
                      <li className="flex items-center gap-2">
                        <Check
                          className="h-3.5 w-3.5 shrink-0 text-sky-400"
                          aria-hidden="true"
                        />
                        <span>Up to {tier.maxLeads.toLocaleString("en-IN")} leads</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check
                          className="h-3.5 w-3.5 shrink-0 text-sky-400"
                          aria-hidden="true"
                        />
                        <span>
                          {tier.maxAiDraftsPerMonth.toLocaleString("en-IN")} AI
                          drafts / month
                        </span>
                      </li>
                    </ul>
                  </div>

                  <p className="mt-4 border-t border-slate-800/80 pt-3 text-[11px] font-medium text-sky-300">
                    {isCurrent ? "Active on this workspace" : "Contact to Upgrade"}
                  </p>
                </article>
              );
            })}
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-xs leading-relaxed text-slate-300">
            <Mail
              className="mt-0.5 h-4 w-4 shrink-0 text-sky-300"
              aria-hidden="true"
            />
            <span>
              <strong className="font-semibold text-slate-100">
                Contact to Upgrade:
              </strong>{" "}
              Online card checkout is not enabled inside this workspace yet.
              Write to{" "}
              <a
                href={`mailto:${LEGAL_SUPPORT_EMAIL}`}
                className="font-semibold text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
              >
                {LEGAL_SUPPORT_EMAIL}
              </a>{" "}
              with your gym name to switch to Starter, Growth, or Business. See
              our{" "}
              <Link
                href="/refund-policy"
                className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
              >
                Refund &amp; Cancellation Policy
              </Link>
              .
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
