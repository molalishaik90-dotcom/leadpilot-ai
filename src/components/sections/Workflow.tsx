import type { LucideIcon } from "lucide-react";
import { CalendarCheck, ClipboardList, Sparkles } from "lucide-react";
import { WORKFLOW_STEPS } from "@/data/landing";
import { Badge } from "@/components/ui/Badge";
import { Container } from "@/components/ui/Container";
import type { WorkflowIconName } from "@/types/landing";

const WORKFLOW_ICON_MAP: Record<WorkflowIconName, LucideIcon> = {
  clipboardList: ClipboardList,
  sparkles: Sparkles,
  calendarCheck: CalendarCheck,
};

/** Three-step workflow explanation showing how LeadPilot AI helps convert enquiries. */
export function Workflow() {
  return (
    <section
      id="workflow"
      className="scroll-mt-20 border-y border-slate-800/60 bg-[#080f20]/70 py-20 sm:py-24"
    >
      <Container>
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="neutral">How It Works</Badge>
          <h2 className="font-display mt-4 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            A Simple Follow-Up Workflow Built for Busy Studios
          </h2>
          <p className="mt-4 text-base text-slate-300">
            Designed first for gyms and fitness studios—and ready for dental clinics and
            salons—to keep every prospect organized from enquiry to conversion.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-3">
          {WORKFLOW_STEPS.map((item) => {
            const Icon = WORKFLOW_ICON_MAP[item.icon];
            return (
              <article
                key={item.step}
                className="glass-panel relative rounded-2xl p-6 transition-colors duration-200 hover:border-sky-400/35"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/10 text-sky-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-sm font-semibold text-slate-400">
                    Step {item.step}
                  </span>
                </div>
                <h3 className="font-display mt-5 text-lg font-semibold text-slate-50">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
