import type { Metadata } from "next";
import { LegalPageShell, type LegalSection } from "@/components/legal/LegalPageShell";
import {
  LEGAL_BRAND_NAME,
  LEGAL_EFFECTIVE_DATE,
  LEGAL_SUPPORT_EMAIL,
} from "@/lib/legal";
import { PLAN_CONFIGS } from "@/lib/plans";

export const metadata: Metadata = {
  title: `Refund & Cancellation Policy — ${LEGAL_BRAND_NAME}`,
  description:
    "Clear trial terms, workspace plan billing, cancellation procedure, and refund/dispute support details for LeadPilot AI.",
};

const REFUND_SECTIONS: LegalSection[] = [
  {
    id: "free-trial",
    title: "1. Free Trial Plan & Allowances",
    paragraphs: [
      `Every new ${LEGAL_BRAND_NAME} workspace begins on the ${PLAN_CONFIGS.free.name} plan (${PLAN_CONFIGS.free.priceLabel}), which includes up to ${PLAN_CONFIGS.free.maxLeads} leads and ${PLAN_CONFIGS.free.maxAiDraftsPerMonth} AI WhatsApp follow-up drafts per month.`,
      "No credit card or automatic online charge is collected when creating an account on the Free Trial plan, so there are zero surprise trial-to-paid charges.",
    ],
  },
  {
    id: "paid-plans",
    title: "2. Paid Subscription Plans & Billing Status",
    paragraphs: [
      `Paid tiers (${PLAN_CONFIGS.starter.name} at ${PLAN_CONFIGS.starter.priceLabel}, ${PLAN_CONFIGS.growth.name} at ${PLAN_CONFIGS.growth.priceLabel}, and ${PLAN_CONFIGS.business.name} at ${PLAN_CONFIGS.business.priceLabel}) expand lead capacity and monthly AI draft quotas.`,
      `Self-serve online card checkout is currently not active inside the dashboard. Paid upgrades and renewals are coordinated directly with workspace owners through ${LEGAL_SUPPORT_EMAIL}, with clear written confirmation of plan tier, price, and billing period before activation.`,
    ],
  },
  {
    id: "cancellation",
    title: "3. Cancellation & Downgrade Rules",
    paragraphs: [
      "You can cancel or request a downgrade of a paid workspace plan at any time—there are no long-term lock-in contracts or hidden cancellation fees.",
    ],
    bullets: [
      `To cancel or downgrade before your next billing period, write to ${LEGAL_SUPPORT_EMAIL} with your registered workspace email and gym name.`,
      "Cancellations stop future billing and remain active through the end of the already-paid billing cycle (unless otherwise agreed in writing).",
      "Downgrading to Free Trial preserves existing workspace access, while new additions remain subject to Free Trial quotas (25 leads / 20 monthly AI drafts).",
    ],
  },
  {
    id: "refunds-disputes",
    title: "4. Refund Requests & Billing Disputes",
    paragraphs: [
      "We want pricing and billing to stay fair and transparent:",
    ],
    bullets: [
      "Duplicate or Erroneous Charges: Any verified accidental duplicate payment or billing error is refunded in full cleanly to the original payment method.",
      "Initial Paid Onboarding / Technical Issues: If a workspace encounters a verified critical platform outage or billing discrepancy within 7 days of initiating a paid plan that our support team cannot resolve promptly, we review prorated or full refunds fairly on a case-by-case basis.",
      `How to Request a Refund or Raise a Dispute: Email ${LEGAL_SUPPORT_EMAIL} with your gym name, registered account email, transaction reference, and brief reason. Verified requests are reviewed within 5 business days.`,
    ],
  },
];

/** Public Refund & Cancellation Policy route (/refund-policy). */
export default function RefundPolicyPage() {
  return (
    <LegalPageShell
      badgeLabel="Refund & Cancellation"
      title={`${LEGAL_BRAND_NAME} Refund & Cancellation Policy`}
      effectiveDate={LEGAL_EFFECTIVE_DATE}
      currentPath="/refund-policy"
      intro="Clear, straightforward terms explaining Free Trial limits, how paid gym subscriptions and cancellations work, and how refund or billing dispute requests are handled."
      siblingLink={{ label: "Terms & Conditions", href: "/terms" }}
      sections={REFUND_SECTIONS}
    />
  );
}
