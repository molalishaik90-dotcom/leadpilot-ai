import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { PRICING_TIERS } from "@/data/landing";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";

/** Production pricing section linking each tier CTA directly to /signup. */
export function PricingPreview() {
  return (
    <section
      id="pricing"
      className="scroll-mt-20 border-t border-slate-800/60 bg-[#070d1e]/80 py-20 sm:py-24"
    >
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="accent">Simple, Transparent Pricing</Badge>
          <h2 className="font-display mt-4 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            Plans for Gyms &amp; Fitness Studios
          </h2>
          <p className="mt-4 text-base text-slate-300">
            Choose the plan that fits your enquiry volume. Every gym starts with
            a free trial workspace and upgrades as you grow.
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
                    Includes WhatsApp AI drafts &amp; public trial booking form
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
                <Link
                  href="/signup"
                  className={cn(
                    "inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400",
                    tier.highlighted
                      ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg shadow-blue-600/25 ring-1 ring-sky-300/25 hover:from-blue-500 hover:to-sky-500 hover:shadow-blue-500/35"
                      : "border border-slate-700/80 bg-slate-900/70 text-slate-100 hover:border-sky-400/50 hover:bg-slate-800/80"
                  )}
                >
                  {tier.ctaLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-relaxed text-slate-300">
          Start free with up to 25 leads and 20 AI drafts. Upgrade or cancel
          anytime—see our{" "}
          <Link
            href="/refund-policy"
            className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
          >
            Refund &amp; Cancellation Policy
          </Link>{" "}
          and{" "}
          <Link
            href="/terms"
            className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
          >
            Terms &amp; Conditions
          </Link>
          .
        </p>
      </Container>
    </section>
  );
}
