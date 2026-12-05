import type { Metadata } from "next";
import { LegalPageShell, type LegalSection } from "@/components/legal/LegalPageShell";
import {
  LEGAL_BRAND_NAME,
  LEGAL_EFFECTIVE_DATE,
  LEGAL_SUPPORT_EMAIL,
} from "@/lib/legal";

export const metadata: Metadata = {
  title: `Cookie Policy — ${LEGAL_BRAND_NAME}`,
  description:
    "Details on strictly necessary authentication/consent cookies, optional analytics consent gating, storage persistence, and managing consent preferences.",
};

const COOKIE_SECTIONS: LegalSection[] = [
  {
    id: "what-are-cookies",
    title: "1. How LeadPilot AI Uses Cookies & Local Storage",
    paragraphs: [
      "Cookies and first-party browser storage (localStorage) are small pieces of data saved in your browser so you can stay signed in securely and retain your privacy choices.",
      "We separate browser storage into strictly necessary items required for security and login, and optional product analytics that remain completely off unless you opt in.",
    ],
  },
  {
    id: "strictly-necessary",
    title: "2. Strictly Necessary Cookies (Always Active)",
    paragraphs: [
      "Strictly necessary storage cannot be switched off because authenticated sign-in, multi-tenant session security, and remembering your consent choice depend directly on it. None of these items are used for cross-site advertising.",
    ],
    bullets: [
      "Supabase Authentication Cookies (sb-*-auth-token via @supabase/ssr & proxy.ts): Maintain encrypted user session tokens for /dashboard and /onboarding routes and refresh sessions securely.",
      "Consent Preference State (leadpilot_consent_v1 cookie & localStorage): Remembers whether you accepted or rejected optional analytics so the banner respects your choice across visits.",
    ],
  },
  {
    id: "optional-analytics",
    title: "3. Optional Analytics & Consent Gating",
    paragraphs: [
      "Optional analytics are disabled by default. No third-party marketing pixels, social retargeting tags, or unconsented behavioral analytics scripts are loaded on public landing pages, /join/[slug] forms, or authenticated dashboard routes.",
      "Any optional first-party analytics hooks in the codebase are gated cleanly behind isAnalyticsConsentGranted() / runWithAnalyticsConsent() and do not execute unless you explicitly opt in via Accept All or the Custom Preferences switch.",
    ],
  },
  {
    id: "persistence",
    title: "4. Storage Persistence & Third-Party Processing",
    paragraphs: [
      "Different items persist only for as long as needed for their purpose:",
    ],
    bullets: [
      "leadpilot_consent_v1: Retained for up to 180 days (or until you update, withdraw, or clear browser storage).",
      "Supabase Auth Session Cookies: Managed for the lifetime of your signed-in session and cleared upon signing out in /dashboard.",
      "No Ad Networks: Fonts are bundled via Next.js font optimization, and QR posters render locally in your browser without setting third-party cookies.",
    ],
  },
  {
    id: "manage-withdraw",
    title: "5. How to Change or Withdraw Consent Anytime",
    paragraphs: [
      "You can update or withdraw optional consent at any moment using the 'Manage Consent Settings' button at the top of this page, via the 'Manage Consent' link in any site footer, or by clearing site cookies in your browser settings.",
      `If you have questions about cookies or privacy controls, contact ${LEGAL_SUPPORT_EMAIL}.`,
    ],
  },
];

/** Dedicated Cookie Policy & interactive consent management route (/cookies). */
export default function CookiePolicyPage() {
  return (
    <LegalPageShell
      badgeLabel="Cookie Policy"
      title={`${LEGAL_BRAND_NAME} Cookie Policy`}
      effectiveDate={LEGAL_EFFECTIVE_DATE}
      currentPath="/cookies"
      intro="This Cookie Policy explains which cookies and browser storage items LeadPilot AI sets, why strictly necessary session and consent cookies remain active, and how you can grant or withdraw optional analytics consent."
      siblingLink={{ label: "Privacy Policy", href: "/privacy" }}
      showConsentControls
      sections={COOKIE_SECTIONS}
    />
  );
}
