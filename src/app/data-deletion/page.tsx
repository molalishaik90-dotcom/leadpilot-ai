import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Clock, ShieldCheck, Trash2 } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/ui/Badge";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Container } from "@/components/ui/Container";
import {
  GRIEVANCE_EMAIL,
  LEGAL_BRAND_NAME,
  LEGAL_EFFECTIVE_DATE,
} from "@/lib/legal";
import { DataDeletionForm } from "./DataDeletionForm";

export const metadata: Metadata = {
  title: `Data Deletion Request — ${LEGAL_BRAND_NAME}`,
  description:
    "DPDP Act compliant Data Deletion Request page allowing gym leads and gym owners to request erasure of personal data within 30 days.",
};

/** Public DPDP-compliant personal data erasure request page (/data-deletion). */
export default function DataDeletionPage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip">
      <div
        aria-hidden="true"
        className="bg-grid-navy pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_at_top,black_25%,transparent_75%)]"
      />

      <header className="glass-navbar sticky top-0 z-40">
        <Container className="flex h-16 items-center justify-between gap-4">
          <BrandLogo />
          <div className="flex items-center gap-3">
            <Link
              href="/privacy"
              className="hidden rounded-xl px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:inline-flex"
            >
              Privacy Policy
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/75 px-3.5 py-2 text-xs font-semibold text-slate-100 transition-colors hover:border-sky-400/50 hover:bg-slate-800/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Home
            </Link>
          </div>
        </Container>
      </header>

      <main className="relative z-10 flex-1 py-12 sm:py-16">
        <Container className="max-w-4xl space-y-6">
          <section className="glass-panel rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge variant="accent">DPDP Act · Right to Erasure</Badge>
              <span className="text-xs font-medium text-slate-300">
                Updated: {LEGAL_EFFECTIVE_DATE}
              </span>
            </div>

            <h1 className="font-display mt-4 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
              Personal Data Deletion Request
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
              Both prospective gym visitors (whose trial enquiry details were
              collected via a gym&apos;s <span className="font-mono text-sky-300">/join/[slug]</span>{" "}
              form or desk) and gym owners/staff with a {LEGAL_BRAND_NAME} account
              can request erasure of their personal data at any time.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-800/90 bg-slate-950/65 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
                  <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Processed Within 30 Days</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  Verified requests are completed promptly within 30 days—well
                  within the 90-day statutory DPDP limit.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-slate-950/65 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Identity-Safe Verification</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  No records are deleted directly from an unauthenticated
                  browser form—requests go to our Grievance Desk for verification.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800/90 bg-slate-950/65 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
                  <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Direct Contact</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  Or email{" "}
                  <a
                    href={`mailto:${GRIEVANCE_EMAIL}`}
                    className="font-semibold text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
                  >
                    {GRIEVANCE_EMAIL}
                  </a>{" "}
                  directly with your request details.
                </p>
              </div>
            </div>
          </section>

          <DataDeletionForm />
        </Container>
      </main>

      <Footer />
    </div>
  );
}
