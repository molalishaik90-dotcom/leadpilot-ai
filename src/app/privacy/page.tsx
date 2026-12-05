import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Trash2 } from "lucide-react";
import { LegalPageShell, type LegalSection } from "@/components/legal/LegalPageShell";
import {
  GRIEVANCE_EMAIL,
  GRIEVANCE_OFFICER_NAME,
  GRIEVANCE_PHONE,
  GRIEVANCE_RESPONSE_TIMELINE,
  LEGAL_BRAND_NAME,
  LEGAL_BUSINESS_ADDRESS,
  LEGAL_BUSINESS_NAME,
  LEGAL_EFFECTIVE_DATE,
  LEGAL_SUPPORT_EMAIL,
} from "@/lib/legal";

export const metadata: Metadata = {
  title: `Privacy Policy — ${LEGAL_BRAND_NAME}`,
  description:
    "Plain-language Privacy Policy aligned with India's DPDP Act & DPDP Rules covering collected data, purposes, retention, third-party processors, under-18 notice, breach readiness, and grievance redressal.",
};

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: "overview",
    title: "1. Who We Are & DPDP Act Roles",
    paragraphs: [
      `${LEGAL_BRAND_NAME} (${LEGAL_BUSINESS_NAME === LEGAL_BRAND_NAME ? LEGAL_BUSINESS_ADDRESS : `operated by ${LEGAL_BUSINESS_NAME}, ${LEGAL_BUSINESS_ADDRESS}`}) provides gym lead management, conversion analytics, follow-up reminder tracking, public trial enquiry pages (/join/[slug]), local front-desk QR cards, and editable AI-assisted WhatsApp follow-up drafts.`,
      "Under India's Digital Personal Data Protection Act (DPDP Act) and DPDP Rules, each gym or fitness studio ('Workspace Operator') acts as the Data Fiduciary for trial and member enquiries collected into its workspace, while LeadPilot AI processes workspace account records and acts on the studio's instructions to host and organize enquiry details securely.",
    ],
  },
  {
    id: "data-collected",
    title: "2. What Personal Data Is Collected",
    paragraphs: [
      "We follow strict data minimization and collect only the personal data necessary to operate gym accounts and process trial enquiries:",
    ],
    bullets: [
      "Gym Owner & Staff Account Information: Account email address, authentication session state managed via our auth provider, business/gym name, public workspace URL slug, subscription tier, and monthly AI draft counters.",
      "Lead Enquiry Fields (/join/[slug] & Dashboard CRM): Full name, WhatsApp / phone number, enquiry source (such as Walk-in, Phone, Instagram, Facebook, Website, Referral, or Other), optional fitness goals or notes, pipeline stage, and scheduled callback reminders.",
      "Security, Usage & Preference Metadata: Timestamped AI draft usage audit counts (to enforce workspace quotas), anti-bot honeypot/rate-limit checks, and your explicit cookie/consent choice.",
      "Prohibited Sensitive Data: Workspaces must not enter medical diagnoses, financial card details, or government identity numbers inside free-text notes.",
    ],
  },
  {
    id: "purpose-consent",
    title: "3. Why It Is Collected & How Consent Works",
    paragraphs: [
      "Personal data is collected strictly for clear, specified purposes: authenticating studio users, delivering /join/[slug] trial enquiries into the listed gym's private dashboard, scheduling follow-up reminders, displaying organization-scoped conversion analytics, enforcing subscription quotas, preventing automated spam, and generating editable WhatsApp follow-up drafts.",
      "Affirmative Consent Without Pre-Ticked Boxes: Every consent checkbox and optional analytics switch in LeadPilot AI starts unchecked by default. Gym operators affirmatively accept our Terms & Privacy Policy at /signup, visitors affirmatively tick consent on /join/[slug] so the named gym may follow up about their trial, and optional browser analytics remain off unless opted in via our Consent Banner or Preferences modal.",
    ],
    bullets: [
      "Human-Reviewed WhatsApp Drafts Only: LeadPilot AI does not automatically broadcast unsolicited WhatsApp blasts—gym staff review every draft before manually opening WhatsApp (wa.me).",
      "Withdrawing Consent Anytime: Click 'Manage Consent Settings' above or 'Manage Consent' in any footer to withdraw optional analytics consent with one click. Trial visitors may also ask the relevant gym or contact our Grievance Officer below to withdraw follow-up consent or erase their enquiry.",
    ],
  },
  {
    id: "retention-erasure",
    title: "4. Data Retention, Correction & Deletion Practices",
    paragraphs: [
      "We retain personal data only for as long as needed to fulfill the stated purpose, support an active studio workspace, resolve disputes, prevent abuse, or comply with applicable Indian legal obligations.",
    ],
    bullets: [
      "Direct Workspace Erasure & Editing: Authorized gym teams can edit lead details, remove leads, or clear follow-up reminders directly inside /dashboard at any time.",
      `Data Principal Rights (Access, Correction & Erasure): Gym account holders and lead visitors may submit a Data Deletion Request at /data-deletion or email ${GRIEVANCE_EMAIL} / ${LEGAL_SUPPORT_EMAIL}. Verified erasure requests are completed promptly within 30 days (within the 90-day DPDP statutory limit).`,
      "Visitor Verification: If you submitted an enquiry via a gym's /join/[slug] form, include your phone number and the gym's name or URL so we can locate and coordinate erasure cleanly with that studio.",
    ],
  },
  {
    id: "third-party-processors",
    title: "5. Third-Party & Processor Categories",
    paragraphs: [
      "LeadPilot AI does not sell personal data or lead phone numbers. We use vetted processor categories solely to deliver the service without exposing server secrets in browser code:",
    ],
    bullets: [
      "Database & Authentication Infrastructure (e.g., Supabase): Hosts multi-tenant PostgreSQL data and user authentication sessions isolated by Row-Level Security (RLS). Only public publishable keys are used in client bundles; service keys are never exposed in client code.",
      "Cloud Application Hosting & Delivery (e.g., Vercel): Serves encrypted HTTPS application routes and Server Actions.",
      "Server-Side AI Draft Generation Provider (e.g., Google Gemini API): Processes sanitized, length-capped lead context strictly from authenticated server actions (with persistent interaction storage disabled via store: false) using server-side credentials only.",
      "User-Initiated Messaging Workflow (WhatsApp wa.me links): When gym staff click 'Open in WhatsApp', their browser opens an external wa.me link (using rel='noopener noreferrer') strictly on user action.",
    ],
  },
  {
    id: "under-18-notice",
    title: "6. Under-18 & Guardian Consent Notice",
    paragraphs: [
      "Account registration for gym workspaces (/signup and /onboarding) is restricted to adults aged 18 years or older.",
      "If an individual under the age of 18 wishes to enquire about a youth fitness program or gym trial through a /join/[slug] form, submission must only be made with verifiable permission and supervision from a parent or lawful guardian, in accordance with Section 9 of the DPDP Act.",
      "LeadPilot AI does not knowingly track, behaviorally profile, or direct targeted advertising toward individuals under 18. If a parent or guardian believes a minor submitted enquiry details without guardian consent, please contact our Grievance Officer immediately for prompt erasure.",
    ],
  },
  {
    id: "security-breach",
    title: "7. Security Safeguards & Breach Notification Readiness",
    paragraphs: [
      "We maintain layered technical safeguards including HTTPS encryption in transit, organization-scoped PostgreSQL Row-Level Security (is_member_of(organization_id) / membership verification), server-side input trimming and length caps, control-character and prompt-injection stripping, honeypot bot trapping, burst rate limits, and strict isolation of server API keys.",
      "Personal Data Breach Notification Readiness: In the event of a personal data breach affecting LeadPilot AI systems, we follow an incident-response procedure to contain the event, assess scope, notify the Data Protection Board of India and affected individuals without undue delay in the form and timelines prescribed under the DPDP Act and DPDP Rules, and assist affected gym Data Fiduciaries promptly.",
    ],
  },
  {
    id: "grievance-contact",
    title: "8. Grievance Officer & Data Protection Contact",
    paragraphs: [
      "To exercise rights under the DPDP Act, withdraw consent, request correction or erasure, or raise any privacy complaint or grievance, contact our designated Grievance Officer:",
    ],
    bullets: [
      `Grievance Officer: ${GRIEVANCE_OFFICER_NAME}`,
      `Grievance Email: ${GRIEVANCE_EMAIL}`,
      `Grievance Phone: ${GRIEVANCE_PHONE}`,
      `Response Timeline: ${GRIEVANCE_RESPONSE_TIMELINE}`,
      `Legal Entity & Support: ${LEGAL_BUSINESS_NAME} · ${LEGAL_BUSINESS_ADDRESS} · General Support: ${LEGAL_SUPPORT_EMAIL}`,
    ],
  },
];

/** Public Privacy Policy route (/privacy). */
export default function PrivacyPolicyPage() {
  return (
    <LegalPageShell
      badgeLabel="Privacy Policy · DPDP Act"
      title={`${LEGAL_BRAND_NAME} Privacy Policy`}
      effectiveDate={LEGAL_EFFECTIVE_DATE}
      currentPath="/privacy"
      intro="This plain-English Privacy Policy explains what personal data LeadPilot AI collects, why it is collected, retention and erasure practices, third-party processor categories, our under-18 guardian notice, security and breach readiness, and Grievance Officer contact details under India's DPDP Act and DPDP Rules."
      siblingLink={{ label: "Cookie Policy", href: "/cookies" }}
      showConsentControls
      extraBanner={
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sky-400/25 bg-slate-950/75 p-4 text-xs">
          <div className="flex items-start gap-2.5 text-slate-200">
            <Trash2
              className="mt-0.5 h-4 w-4 shrink-0 text-sky-300"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold text-slate-100">
                Request Personal Data Erasure
              </p>
              <p className="mt-0.5 text-slate-300">
                Gym leads and account owners can submit a verified deletion
                request processed within 30 days.
              </p>
            </div>
          </div>
          <Link
            href="/data-deletion"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-sky-400/40 bg-sky-500/15 px-3.5 py-1.5 font-semibold text-sky-100 transition-colors hover:bg-sky-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            Open Data Deletion Form
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      }
      sections={PRIVACY_SECTIONS}
    />
  );
}
