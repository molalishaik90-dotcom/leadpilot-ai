"use client";

import { useState } from "react";
import { Check, Info, X } from "lucide-react";
import { PRICING_TIERS } from "@/data/landing";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge";
import { ActionButton } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";

/** Proposed pricing preview with transparent prototype disclaimer and plan selection state. */
export function PricingPreview() {
  const [selectedPlanName, setSelectedPlanName] = useState<string | null>(null);

  return (
    <section
      id="pricing"
      className="scroll-mt-20 border-t border-slate-800/60 bg-[#070d1e]/80 py-20 sm:py-24"
    >
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="accent">Introductory / Proposed Pricing</Badge>
          <h2 className="font-display mt-4 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            Proposed Plans for Gyms, Clinics &amp; Salons
          </h2>
          <p className="mt-4 text-base text-slate-300">
            Below is our introductory proposed pricing structure with planned AI usage
            limits. This is a prototype preview—not a confirmed billing offer.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {PRICING_TIERS.map((tier) => (
            <article
              key={tier.id}
              className={cn(
                "glass-panel relative flex flex-col justify-between rounded-2xl p-7 transition-all duration-200",
                tier.highlighted
                  ? "border-sky-400/50 bg-gradient-to-b from-blue-950/60 via-[#0e1935]/90 to-[#0a1228]/95 shadow-2xl shadow-blue-950/60"
                  : "hover:border-slate-700"
              )}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-bold text-slate-50">
                    {tier.name}
                  </h3>
                  {tier.badge && (
                    <Badge variant="accent" className="shrink-0">
                      {tier.badge}
                    </Badge>
                  )}
                </div>

                <p className="mt-2 text-sm text-slate-300">{tier.tagline}</p>

                <div className="mt-6 border-b border-slate-800/80 pb-6">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display text-4xl font-extrabold text-slate-50">
                      {tier.proposedMonthlyPrice}
                    </span>
                    <span className="text-sm text-slate-400">/ month</span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-sky-300">
                    Introductory proposed pricing · Not a confirmed billing offer
                  </p>
                </div>

                <ul className="mt-6 space-y-3">
                  {tier.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-sm text-slate-200"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-sky-400"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <ActionButton
                  variant={tier.highlighted ? "primary" : "secondary"}
                  className="w-full"
                  onClick={() => setSelectedPlanName(tier.name)}
                >
                  {tier.ctaLabel}
                </ActionButton>
              </div>
            </article>
          ))}
        </div>

        <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-relaxed text-slate-400">
          Note: All tiers, AI usage limits, and ₹ monthly amounts shown above are
          introductory proposed pricing for planning and prototype preview purposes only.
          No live payment gateway or subscription billing is active yet.
        </p>

        {selectedPlanName && (
          <div
            role="status"
            aria-live="polite"
            className="mx-auto mt-6 flex max-w-3xl items-start justify-between gap-4 rounded-xl border border-sky-400/35 bg-sky-500/10 px-4 py-3.5 text-sm text-sky-100"
          >
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />
              <p>
                <span className="font-semibold">
                  {selectedPlanName} plan preview selected.
                </span>{" "}
                Prices displayed are introductory/proposed only (not a confirmed billing
                offer). Account creation and subscriptions are not connected in this
                frontend prototype.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedPlanName(null)}
              aria-label="Dismiss plan preview notice"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-sky-200 transition-colors hover:bg-sky-400/20 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-300"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </Container>
    </section>
  );
}
