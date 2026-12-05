import Link from "next/link";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { HERO_METRICS, SAMPLE_LEADS, TARGET_CUSTOMERS } from "@/data/landing";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";
import type { SampleLeadRow } from "@/types/landing";

const STAGE_BADGE_STYLE: Record<SampleLeadRow["stage"], string> = {
  "Follow-Up Due": "border-sky-400/30 bg-sky-400/10 text-sky-300",
  "Draft Saved": "border-indigo-400/30 bg-indigo-400/10 text-indigo-300",
  Converted: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
};

/** Above-the-fold SaaS hero with lead follow-up positioning and workspace snapshot. */
export function Hero() {
  return (
    <section className="relative overflow-hidden pb-20 pt-14 sm:pb-24 sm:pt-20 lg:pt-24">
      <div
        aria-hidden="true"
        className="bg-grid-navy pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_78%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-blue-600/15 blur-3xl"
      />

      <Container className="relative z-10">
        <div className="mx-auto max-w-3xl text-center">
          <Badge variant="accent" className="mb-6">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Lead Management &amp; AI Follow-Up Platform
          </Badge>

          <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-50 sm:text-5xl lg:text-6xl lg:leading-[1.1]">
            Turn More Enquiries Into{" "}
            <span className="bg-gradient-to-r from-sky-300 via-blue-400 to-indigo-300 bg-clip-text text-transparent">
              Paying Customers.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
            Manage your leads, prepare editable AI WhatsApp follow-up drafts, and
            track timely IST reminders from one organized workspace.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <Link
              href="/signup"
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 ring-1 ring-sky-300/25 transition-all duration-200 hover:from-blue-500 hover:to-sky-500 hover:shadow-blue-500/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:w-auto"
            >
              Start Free Trial
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/70 px-5 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:border-sky-400/50 hover:bg-slate-800/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:w-auto"
            >
              Log In
            </Link>
          </div>

          <ul
            aria-label="Target customer segments"
            className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-medium text-slate-300 sm:text-sm"
          >
            {TARGET_CUSTOMERS.map((label) => (
              <li key={label} className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-sky-400" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>
        </div>

        {/* Workspace Overview Snapshot */}
        <div id="workspace-overview" className="mx-auto mt-14 max-w-5xl scroll-mt-24">
          <div className="glass-panel relative overflow-hidden rounded-2xl p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-600" />
                </div>
                <span className="truncate font-mono text-xs text-slate-300">
                  ironpeak-fitness / dashboard
                </span>
              </div>
              <Badge variant="neutral" className="shrink-0">
                <Sparkles className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                Illustrative Workspace Preview
              </Badge>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {HERO_METRICS.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-xl border border-slate-800/90 bg-slate-950/60 p-4"
                >
                  <p className="text-xs font-medium text-slate-300">{metric.label}</p>
                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                    <span className="font-display text-2xl font-bold text-slate-50">
                      {metric.value}
                    </span>
                    <span className="font-mono text-xs font-medium text-sky-300">
                      {metric.note}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 overflow-hidden rounded-xl border border-slate-800/90 bg-slate-950/65">
              <div className="hidden grid-cols-12 gap-4 border-b border-slate-800/80 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-300 md:grid">
                <div className="col-span-3">Lead &amp; Interest</div>
                <div className="col-span-4">AI Follow-Up Draft</div>
                <div className="col-span-2">Reminder</div>
                <div className="col-span-3 text-right">Lead Stage</div>
              </div>
              <div className="divide-y divide-slate-800/70">
                {SAMPLE_LEADS.map((lead) => (
                  <div
                    key={lead.leadName}
                    className="grid grid-cols-1 gap-3 px-4 py-3.5 md:grid-cols-12 md:items-center md:gap-4"
                  >
                    <div className="md:col-span-3">
                      <p className="text-sm font-semibold text-slate-100">
                        {lead.leadName}
                      </p>
                      <p className="text-xs text-slate-300">{lead.interest}</p>
                    </div>
                    <div className="text-xs text-slate-200 md:col-span-4 md:text-sm">
                      {lead.aiDraftSummary}
                    </div>
                    <div className="font-mono text-xs text-sky-300 md:col-span-2">
                      {lead.reminder}
                    </div>
                    <div className="md:col-span-3 md:text-right">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
                          STAGE_BADGE_STYLE[lead.stage]
                        )}
                      >
                        {lead.stage}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <p className="mt-4 text-center text-xs text-slate-300">
              Illustrative sample workspace data — your live dashboard reflects real
              walk-ins, social enquiries, and IST reminder queues for your studio.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
