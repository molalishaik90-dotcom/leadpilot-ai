export const PLAN_IDS = ["free", "starter", "growth", "business"] as const;

export type PlanId = (typeof PLAN_IDS)[number];

export interface PlanConfig {
  id: PlanId;
  name: string;
  monthlyPriceInr: number;
  priceLabel: string;
  maxLeads: number;
  maxAiDraftsPerMonth: number;
  tagline: string;
  badge?: string;
  highlighted?: boolean;
}

export const PLAN_CONFIGS: Record<PlanId, PlanConfig> = {
  free: {
    id: "free",
    name: "Free Trial",
    monthlyPriceInr: 0,
    priceLabel: "₹0/mo",
    maxLeads: 25,
    maxAiDraftsPerMonth: 20,
    tagline: "Starter trial allowance for testing LeadPilot AI in your gym.",
  },
  starter: {
    id: "starter",
    name: "Starter",
    monthlyPriceInr: 1499,
    priceLabel: "₹1,499/mo",
    maxLeads: 150,
    maxAiDraftsPerMonth: 100,
    tagline: "Entry tier for single gyms and independent fitness studios.",
  },
  growth: {
    id: "growth",
    name: "Growth",
    monthlyPriceInr: 2999,
    priceLabel: "₹2,999/mo",
    maxLeads: 500,
    maxAiDraftsPerMonth: 300,
    tagline: "For growing gyms, fitness clubs, and busy front desks.",
    badge: "Popular",
    highlighted: true,
  },
  business: {
    id: "business",
    name: "Business",
    monthlyPriceInr: 4999,
    priceLabel: "₹4,999/mo",
    maxLeads: 2000,
    maxAiDraftsPerMonth: 1000,
    tagline: "High-volume workspace for multi-branch gyms and fitness brands.",
  },
};

export const PAID_UPGRADE_PLANS: ReadonlyArray<PlanConfig> = [
  PLAN_CONFIGS.starter,
  PLAN_CONFIGS.growth,
  PLAN_CONFIGS.business,
];

const PLAN_ID_SET = new Set<string>(PLAN_IDS);

/**
 * Resolves a stored organization plan slug to its typed PlanConfig,
 * defaulting safely to the Free Trial plan when missing or unrecognized.
 */
export function getPlanConfig(plan: string | null | undefined): PlanConfig {
  const normalized = typeof plan === "string" ? plan.trim().toLowerCase() : "";
  if (PLAN_ID_SET.has(normalized)) {
    return PLAN_CONFIGS[normalized as PlanId];
  }
  return PLAN_CONFIGS.free;
}
