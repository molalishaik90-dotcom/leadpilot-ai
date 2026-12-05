import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  BellRing,
  Gauge,
  LayoutDashboard,
  Sparkles,
  Users,
} from "lucide-react";
import { FEATURES } from "@/data/landing";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";
import type { FeatureIconName } from "@/types/landing";

const FEATURE_ICON_MAP: Record<FeatureIconName, LucideIcon> = {
  layoutDashboard: LayoutDashboard,
  sparkles: Sparkles,
  bellRing: BellRing,
  barChart: BarChart3,
  users: Users,
  gauge: Gauge,
};

/** Six-card product capabilities section powered by Lucide icons. */
export function Features() {
  return (
    <section id="features" className="scroll-mt-20 py-20 sm:py-24">
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="accent">Core Features</Badge>
          <h2 className="font-display mt-4 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            Everything You Need to Manage Leads and Follow-Ups
          </h2>
          <p className="mt-4 text-base text-slate-300">
            Keep track of every enquiry, prepare personalized follow-up messages, and
            monitor conversion performance without losing warm prospects.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = FEATURE_ICON_MAP[feature.icon];
            return (
              <article
                key={feature.id}
                className="glass-panel group flex flex-col rounded-2xl p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-400/40"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/20 to-sky-400/10 text-sky-300 ring-1 ring-sky-400/25">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full border border-slate-700/80 bg-slate-900/75 px-2.5 py-1 text-xs font-medium text-slate-300">
                    {feature.tag}
                  </span>
                </div>

                <h3 className="font-display mt-5 text-lg font-semibold text-slate-50">
                  {feature.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
