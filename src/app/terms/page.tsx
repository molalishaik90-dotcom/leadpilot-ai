import type { Metadata } from "next";
import { LegalPageShell, type LegalSection } from "@/components/legal/LegalPageShell";
import {
  LEGAL_BRAND_NAME,
  LEGAL_EFFECTIVE_DATE,
  LEGAL_JURISDICTION,
  LEGAL_SUPPORT_EMAIL,
} from "@/lib/legal";
import { PLAN_CONFIGS } from "@/lib/plans";

export const metadata: Metadata = {
  title: `Terms & Conditions — ${LEGAL_BRAND_NAME}`,
  description:
    "Terms of Service covering eligibility, anti-spam rules, AI draft review responsibility, plan quotas, liability limits, and Indian governing law.",
};

const TERMS_SECTIONS: LegalSection[] = [
  {
    id: "eligibility",
    title: "1. Acceptance & Account Eligibility",
    paragraphs: [
      `By creating an account, accessing a studio workspace, or using ${LEGAL_BRAND_NAME} (including the dashboard CRM, conversion analytics, IST reminder tracker, /join/[slug] enquiry forms, QR cards, and AI WhatsApp draft tools), you agree to these Terms & Conditions and our Privacy Policy.`,
      "You represent that you are at least 18 years old and authorized to act on behalf of the gym, fitness studio, or business associated with your workspace.",
    ],
  },
  {
    id: "acceptable-use",
    title: "2. Acceptable Use & Strict Anti-Spam Policy",
    paragraphs: [
      "LeadPilot AI is built strictly for genuine, consent-based follow-ups with prospective studio members. You must NOT use the platform to:",
    ],
    bullets: [
      "Send unsolicited bulk messages, cold spam blasts, harassing, threatening, deceptive, or illegal outreach via WhatsApp or phone.",
      "Contact leads without valid enquiry consent, or continue messaging anyone who has asked to opt out or requested erasure.",
      "Probe, bypass, or flood honeypots, public /join/[slug] forms, or AI draft burst limits using automated scripts or bots.",
      "Attempt prompt-injection attacks aimed at overriding AI system behavior, or store sensitive health/medical/card numbers in free-text fields.",
    ],
  },
  {
    id: "ai-disclaimer",
    title: "3. AI WhatsApp Drafts Disclaimer (Human Review Required)",
    paragraphs: [
      "AI-generated WhatsApp follow-up drafts are suggestions only ('Draft Only'). LeadPilot AI never sends WhatsApp messages automatically on your behalf.",
      "Gym staff must review, verify, and edit every draft before copying or clicking 'Open in WhatsApp' (wa.me). You are solely responsible for ensuring accurate studio timings, pricing, offers, and respectful tone in any message you choose to send.",
    ],
  },
  {
    id: "gym-responsibility",
    title: "4. Gym Responsibility for Lead Data",
    paragraphs: [
      "As the Workspace Operator and Data Fiduciary for your enquiries, you are responsible for keeping login credentials secure, restricting access to authorized gym staff, maintaining lawful collection notices at your front desk or social links, and honoring lead correction or deletion requests promptly.",
    ],
  },
  {
    id: "quotas-subscriptions",
    title: "5. Plan Quotas, Subscriptions & Fair Use",
    paragraphs: [
      "Workspace usage is governed by the plan assigned to your organization (enforced server-side). Current plan allowances are:",
    ],
    bullets: [
      `${PLAN_CONFIGS.free.name} (${PLAN_CONFIGS.free.priceLabel}): Up to ${PLAN_CONFIGS.free.maxLeads} leads and ${PLAN_CONFIGS.free.maxAiDraftsPerMonth} AI drafts per calendar month.`,
      `${PLAN_CONFIGS.starter.name} (${PLAN_CONFIGS.starter.priceLabel}): Up to ${PLAN_CONFIGS.starter.maxLeads} leads and ${PLAN_CONFIGS.starter.maxAiDraftsPerMonth} AI drafts per calendar month.`,
      `${PLAN_CONFIGS.growth.name} (${PLAN_CONFIGS.growth.priceLabel}): Up to ${PLAN_CONFIGS.growth.maxLeads.toLocaleString("en-IN")} leads and ${PLAN_CONFIGS.growth.maxAiDraftsPerMonth} AI drafts per calendar month.`,
      `${PLAN_CONFIGS.business.name} (${PLAN_CONFIGS.business.priceLabel}): Up to ${PLAN_CONFIGS.business.maxLeads.toLocaleString("en-IN")} leads and ${PLAN_CONFIGS.business.maxAiDraftsPerMonth.toLocaleString("en-IN")} AI drafts per calendar month.`,
      "Monthly AI draft allowances reset on the 1st of each calendar month (IST) and do not roll over. Billing, cancellations, and refunds are governed by our Refund & Cancellation Policy (/refund-policy).",
    ],
  },
  {
    id: "availability-suspension",
    title: "6. Service Availability, Suspension & Liability Limits",
    paragraphs: [
      "We maintain strong security and uptime safeguards, but third-party networks (such as WhatsApp, database hosting, or upstream AI model availability) can experience occasional interruptions. The platform is provided on an 'as available' basis without guarantees of specific conversion rates or revenue.",
      "We may immediately suspend or terminate access if an account engages in WhatsApp spam, harassment, security abuse, or violation of these Terms.",
      "To the fullest extent permitted by law, LeadPilot AI is not liable for indirect, consequential, or lost-profit damages, and total aggregate liability for any claim is capped at subscription fees paid for the workspace during the three (3) months prior to the claim.",
    ],
  },
  {
    id: "governing-law",
    title: "7. Governing Law, Jurisdiction & Support Contact",
    paragraphs: [
      `These Terms are governed by the laws of India, with courts at ${LEGAL_JURISDICTION} having exclusive jurisdiction over disputes arising out of or relating to the platform.`,
      `For account support, abuse reporting, or legal/grievance notices, contact ${LEGAL_SUPPORT_EMAIL}.`,
    ],
  },
];

/** Public Terms & Conditions route (/terms). */
export default function TermsPage() {
  return (
    <LegalPageShell
      badgeLabel="Terms & Conditions"
      title={`${LEGAL_BRAND_NAME} Terms & Conditions`}
      effectiveDate={LEGAL_EFFECTIVE_DATE}
      currentPath="/terms"
      intro="Please review these Terms & Conditions carefully before using LeadPilot AI. They govern workspace accounts, anti-spam rules, AI draft review responsibilities, subscription quotas, and governing law."
      siblingLink={{ label: "Refund Policy", href: "/refund-policy" }}
      sections={TERMS_SECTIONS}
    />
  );
}
