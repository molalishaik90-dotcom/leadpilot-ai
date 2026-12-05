import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { ConsentPreferencesButton } from "@/components/consent/ConsentPreferencesButton";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/ui/Badge";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Container } from "@/components/ui/Container";
import {
  GRIEVANCE_EMAIL,
  GRIEVANCE_OFFICER_NAME,
  GRIEVANCE_PHONE,
  LEGAL_BUSINESS_ADDRESS,
  LEGAL_BUSINESS_NAME,
  LEGAL_SUPPORT_EMAIL,
} from "@/lib/legal";

export interface LegalSection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

interface LegalPageShellProps {
  badgeLabel: string;
  title: string;
  effectiveDate: string;
  intro: string;
  currentPath:
    | "/privacy"
    | "/terms"
    | "/cookies"
    | "/refund-policy"
    | "/data-deletion";
  siblingLink: {
    label: string;
    href: string;
  };
  sections: LegalSection[];
  showConsentControls?: boolean;
  extraBanner?: ReactNode;
}

const LEGAL_NAV_ITEMS: ReadonlyArray<{
  label: string;
  href:
    | "/privacy"
    | "/terms"
    | "/cookies"
    | "/refund-policy"
    | "/data-deletion";
}> = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Cookie Policy", href: "/cookies" },
  { label: "Refund Policy", href: "/refund-policy" },
  { label: "Data Deletion", href: "/data-deletion" },
];

/** Shared dark-navy layout for public legal and policy pages. */
export function LegalPageShell({
  badgeLabel,
  title,
  effectiveDate,
  intro,
  currentPath,
  siblingLink,
  sections,
  showConsentControls = false,
  extraBanner,
}: LegalPageShellProps) {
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
            <nav
              aria-label="Legal documents navigation"
              className="hidden items-center gap-1 md:flex"
            >
              {LEGAL_NAV_ITEMS.map((item) => {
                const isActive = item.href === currentPath;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={
                      isActive
                        ? "rounded-xl border border-sky-400/35 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200"
                        : "rounded-xl px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                    }
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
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
        <Container className="max-w-4xl">
          <div className="glass-panel rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Badge variant="accent">{badgeLabel}</Badge>
              <span className="text-xs font-medium text-slate-300">
                Effective &amp; Last Updated: {effectiveDate}
              </span>
            </div>

            <h1 className="font-display mt-4 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
              {intro}
            </p>

            {showConsentControls && (
              <div className="mt-6 rounded-xl border border-sky-400/25 bg-slate-950/75 p-4">
                <ConsentPreferencesButton variant="panel-button" />
              </div>
            )}

            {extraBanner}

            <nav
              aria-label="Document sections"
              className="mt-6 flex flex-wrap gap-2 border-t border-slate-800/80 pt-5"
            >
              {sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="rounded-lg border border-slate-700/80 bg-slate-950/75 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/50 hover:text-sky-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                >
                  {section.title}
                </a>
              ))}
            </nav>
          </div>

          <div className="mt-8 space-y-6">
            {sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="glass-panel scroll-mt-24 rounded-2xl p-6 sm:p-8"
              >
                <h2 className="font-display text-lg font-bold tracking-tight text-slate-50 sm:text-xl">
                  {section.title}
                </h2>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-200">
                  {section.paragraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="mt-4 space-y-2.5 border-t border-slate-800/70 pt-4 text-sm leading-relaxed text-slate-200">
                    {section.bullets.map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800/80 bg-slate-950/75 p-5 text-sm text-slate-200">
            <div className="space-y-1.5">
              <p className="font-semibold text-slate-50">
                Business, Support &amp; Grievance Contact
              </p>
              <p className="text-xs leading-relaxed text-slate-300">
                Entity:{" "}
                <span className="font-medium text-slate-100">
                  {LEGAL_BUSINESS_NAME}
                </span>{" "}
                · Address:{" "}
                <span className="text-slate-100">
                  {LEGAL_BUSINESS_ADDRESS}
                </span>
              </p>
              <p className="text-xs leading-relaxed text-slate-300">
                Support:{" "}
                <a
                  href={`mailto:${LEGAL_SUPPORT_EMAIL}`}
                  className="font-semibold text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
                >
                  {LEGAL_SUPPORT_EMAIL}
                </a>{" "}
                · Grievance Officer:{" "}
                <span className="font-medium text-slate-100">
                  {GRIEVANCE_OFFICER_NAME}
                </span>{" "}
                (
                <a
                  href={`mailto:${GRIEVANCE_EMAIL}`}
                  className="font-semibold text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
                >
                  {GRIEVANCE_EMAIL}
                </a>
                , <span className="text-slate-100">{GRIEVANCE_PHONE}</span>)
              </p>
            </div>
            <Link
              href={siblingLink.href}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-600/20 transition-colors hover:from-blue-500 hover:to-sky-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              Read {siblingLink.label}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </main>

      <Footer />
    </div>
  );
}
