import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";

/** Closing call-to-action banner directing visitors to sign up or sign in. */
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
            Capture trial enquiries via your public link, schedule IST follow-up
            reminders, and generate personalized WhatsApp drafts in seconds.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <Link
              href="/signup"
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 ring-1 ring-sky-300/25 transition-all duration-200 hover:from-blue-500 hover:to-sky-500 hover:shadow-blue-500/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:w-auto"
            >
              Start Free Trial
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/70 px-5 py-2.5 text-sm font-semibold text-slate-100 transition-all duration-200 hover:border-sky-400/50 hover:bg-slate-800/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:w-auto"
            >
              Sign In to Dashboard
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
