import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";

/** Closing call-to-action banner summarizing prototype scope and next sections. */
export function CtaBanner() {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <div className="glass-panel relative overflow-hidden rounded-3xl px-6 py-12 text-center sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/60 to-transparent"
          />
          <h2 className="font-display mx-auto max-w-2xl text-2xl font-bold tracking-tight text-slate-50 sm:text-4xl">
            Built to Turn Local Studio Enquiries Into Paying Members
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Designed first for gyms and fitness studios, and expanding to dental clinics
            and salons. Explore the prototype features and proposed plans above.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <ButtonLink href="#pricing" variant="primary" className="w-full sm:w-auto">
              View Proposed Pricing
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="#features" variant="secondary" className="w-full sm:w-auto">
              Review Core Features
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
