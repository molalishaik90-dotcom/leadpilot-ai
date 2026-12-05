import Link from "next/link";
import { FOOTER_COLUMNS } from "@/data/landing";
import { ConsentPreferencesButton } from "@/components/consent/ConsentPreferencesButton";
import { CurrentYear } from "@/components/layout/CurrentYear";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Container } from "@/components/ui/Container";
import {
  GRIEVANCE_EMAIL,
  GRIEVANCE_OFFICER_NAME,
  GRIEVANCE_PHONE,
  GRIEVANCE_RESPONSE_TIMELINE,
  LEGAL_BRAND_NAME,
  LEGAL_BUSINESS_ADDRESS,
  LEGAL_BUSINESS_NAME,
  LEGAL_SUPPORT_EMAIL,
} from "@/lib/legal";

/** SaaS landing page footer with brand summary, legal pages, and consent settings trigger. */
export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#040711] py-14">
      <Container>
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <BrandLogo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
              Lead management, editable AI follow-up drafts, reminder tracking, and
              conversion analytics—starting with gyms and fitness studios, expanding to
              dental clinics and salons.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-200">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-sky-400"
              />
              Built for Gyms &amp; Fitness Studios
            </div>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <div key={column.heading}>
              <h2 className="font-display text-sm font-semibold tracking-wide text-slate-100">
                {column.heading}
              </h2>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((item) => (
                  <li key={`${column.heading}-${item.label}`}>
                    {item.href.startsWith("/") ? (
                      <Link
                        href={item.href}
                        className="text-sm text-slate-300 transition-colors hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
                      >
                        {item.label}
                      </Link>
                    ) : (
                      <a
                        href={item.href}
                        className="text-sm text-slate-300 transition-colors hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
                      >
                        {item.label}
                      </a>
                    )}
                  </li>
                ))}
                {column.heading === "Legal" && (
                  <li>
                    <ConsentPreferencesButton />
                  </li>
                )}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-xl border border-slate-800/90 bg-slate-950/65 p-4 text-xs leading-relaxed text-slate-300">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <p className="font-semibold text-slate-100">
                Business &amp; Support Details
              </p>
              <p className="mt-1">
                Business:{" "}
                <span className="font-medium text-slate-100">
                  {LEGAL_BUSINESS_NAME}
                </span>{" "}
                · Address:{" "}
                <span className="text-slate-100">
                  {LEGAL_BUSINESS_ADDRESS}
                </span>
              </p>
              <p className="mt-1">
                Support Email:{" "}
                <a
                  href={`mailto:${LEGAL_SUPPORT_EMAIL}`}
                  className="font-semibold text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
                >
                  {LEGAL_SUPPORT_EMAIL}
                </a>
              </p>
            </div>
            <div>
              <p className="font-semibold text-slate-100">
                DPDP Grievance &amp; Data Protection Officer
              </p>
              <p className="mt-1">
                Officer:{" "}
                <span className="font-medium text-slate-100">
                  {GRIEVANCE_OFFICER_NAME}
                </span>{" "}
                · Email:{" "}
                <a
                  href={`mailto:${GRIEVANCE_EMAIL}`}
                  className="font-semibold text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
                >
                  {GRIEVANCE_EMAIL}
                </a>{" "}
                · Phone:{" "}
                <span className="text-slate-100">
                  {GRIEVANCE_PHONE}
                </span>
              </p>
              <p className="mt-1 text-slate-300">
                {GRIEVANCE_RESPONSE_TIMELINE}.{" "}
                <Link
                  href="/privacy#grievance-contact"
                  className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
                >
                  View Grievance Details
                </Link>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 border-t border-slate-800/80 pt-8 text-xs text-slate-300 sm:flex-row sm:items-center">
          <p>
            © <CurrentYear /> {LEGAL_BRAND_NAME}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/privacy"
              className="transition-colors hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              Terms &amp; Conditions
            </Link>
            <Link
              href="/cookies"
              className="transition-colors hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              Cookie Policy
            </Link>
            <Link
              href="/refund-policy"
              className="transition-colors hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              Refund Policy
            </Link>
            <Link
              href="/data-deletion"
              className="transition-colors hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              Data Deletion
            </Link>
            <ConsentPreferencesButton className="text-xs" />
          </div>
        </div>
      </Container>
    </footer>
  );
}
