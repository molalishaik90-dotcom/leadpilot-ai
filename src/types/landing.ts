export type FeatureIconName =
  | "layoutDashboard"
  | "sparkles"
  | "bellRing"
  | "barChart"
  | "users"
  | "gauge";

export type WorkflowIconName = "clipboardList" | "sparkles" | "calendarCheck";

export interface NavLink {
  label: string;
  href: string;
}

export interface HeroMetric {
  label: string;
  value: string;
  note: string;
}

export interface SampleLeadRow {
  leadName: string;
  interest: string;
  reminder: string;
  aiDraftSummary: string;
  stage: "Follow-Up Due" | "Draft Saved" | "Converted";
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  tag: string;
  icon: FeatureIconName;
}

export interface WorkflowStep {
  step: string;
  title: string;
  description: string;
  icon: WorkflowIconName;
}

export interface PricingTier {
  id: string;
  name: string;
  tagline: string;
  proposedMonthlyPrice: string;
  badge?: string;
  highlighted?: boolean;
  ctaLabel: string;
  features: string[];
}

export interface FooterColumn {
  heading: string;
  links: NavLink[];
}
