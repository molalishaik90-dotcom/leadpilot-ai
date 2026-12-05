import type {
  FeatureItem,
  FooterColumn,
  HeroMetric,
  NavLink,
  PricingTier,
  SampleLeadRow,
  WorkflowStep,
} from "@/types/landing";

export const NAV_LINKS: NavLink[] = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#workflow" },
  { label: "Pricing", href: "#pricing" },
];

export const TARGET_CUSTOMERS: string[] = [
  "Gyms & Fitness Studios (Primary)",
  "Personal Training Clubs",
  "Dental Clinics (Coming Next)",
  "Salons & Beauty Studios (Coming Next)",
];

export const HERO_METRICS: HeroMetric[] = [
  { label: "Sample Active Leads", value: "24", note: "Illustrative demo" },
  { label: "Follow-Up Reminders Due", value: "7", note: "Illustrative demo" },
  { label: "AI Drafts Used (Plan Quota)", value: "42 / 250", note: "Illustrative demo" },
];

export const SAMPLE_LEADS: SampleLeadRow[] = [
  {
    leadName: "Aarav Mehta",
    interest: "12-Week Strength Membership",
    reminder: "Today · 5:00 PM",
    aiDraftSummary: "Friendly check-in + trial session invite",
    stage: "Follow-Up Due",
  },
  {
    leadName: "Sneha Kapoor",
    interest: "Morning Yoga & Mobility Plan",
    reminder: "Tomorrow · 11:00 AM",
    aiDraftSummary: "Class schedule summary draft",
    stage: "Draft Saved",
  },
  {
    leadName: "Rohan Verma",
    interest: "1-on-1 Personal Training",
    reminder: "Completed · Yesterday",
    aiDraftSummary: "Trainer onboarding welcome note",
    stage: "Converted",
  },
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    step: "01",
    title: "Capture New Enquiries.",
    description:
      "Log walk-in visitors, phone inquiries, and web form leads in one clean dashboard built for busy studio desks.",
    icon: "clipboardList",
  },
  {
    step: "02",
    title: "Generate Personalized Follow-ups.",
    description:
      "Create personalized AI follow-up message drafts tailored to each enquiry's fitness, clinic, or salon interest.",
    icon: "sparkles",
  },
  {
    step: "03",
    title: "Follow Up and Convert Customers.",
    description:
      "Stay on top of scheduled follow-up reminders, update lead stages, and track enquiries through to conversion.",
    icon: "calendarCheck",
  },
];

export const FEATURES: FeatureItem[] = [
  {
    id: "smart-lead-management",
    title: "Smart Lead Management",
    description:
      "Track every enquiry, source, status, and note in one organized lead management dashboard without messy spreadsheets.",
    tag: "Core Workspace",
    icon: "layoutDashboard",
  },
  {
    id: "ai-followup-generator",
    title: "AI Follow-up Generator",
    description:
      "Generate personalized follow-up message drafts matched to each prospect's goal, membership query, or appointment request.",
    tag: "AI Assistant",
    icon: "sparkles",
  },
  {
    id: "automated-followup-reminders",
    title: "Automated Follow-up Reminders",
    description:
      "Never let warm enquiries go cold with timely reminder queues showing exactly who needs a follow-up today.",
    tag: "Scheduling",
    icon: "bellRing",
  },
  {
    id: "customer-conversion-analytics",
    title: "Customer Conversion Analytics",
    description:
      "Monitor enquiry volume, follow-up progress, and lead-to-customer conversion trends in clear visual summaries.",
    tag: "Insights",
    icon: "barChart",
  },
  {
    id: "team-lead-management",
    title: "Team Lead Management",
    description:
      "Assign enquiries to front-desk coordinators, trainers, or staff members so every prospect has clear ownership.",
    tag: "Collaboration",
    icon: "users",
  },
  {
    id: "ai-usage-tracking",
    title: "AI Usage Tracking",
    description:
      "Keep clear visibility into monthly AI generation allowances and team usage limits across your subscription plan.",
    tag: "Plan Controls",
    icon: "gauge",
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: "starter",
    name: "Starter",
    tagline: "Proposed entry tier for single gyms and independent fitness studios.",
    proposedMonthlyPrice: "₹1,499",
    ctaLabel: "Preview Starter Plan",
    features: [
      "Lead management dashboard (1 studio)",
      "Proposed AI follow-up generator allowance",
      "Follow-up reminder queue",
      "Basic conversion summary view",
      "Monthly AI usage counter",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    tagline: "Proposed tier for growing gyms, fitness clubs, and multi-staff desks.",
    proposedMonthlyPrice: "₹2,999",
    badge: "Proposed · Popular",
    highlighted: true,
    ctaLabel: "Preview Growth Plan",
    features: [
      "Expanded lead & team management",
      "Higher proposed AI follow-up usage limit",
      "Scheduled follow-up reminders",
      "Customer conversion analytics dashboard",
      "Team assignment & activity tracking",
    ],
  },
  {
    id: "business",
    name: "Business",
    tagline: "Proposed tier for multi-branch gyms, dental clinics, and salons.",
    proposedMonthlyPrice: "₹4,999",
    ctaLabel: "Preview Business Plan",
    features: [
      "Multi-team lead management workspace",
      "Highest proposed AI usage allowance",
      "Detailed team & conversion analytics",
      "Centralized AI usage tracking across staff",
      "Priority roadmap feedback access",
    ],
  },
];

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "Product",
    links: [
      { label: "Core Features", href: "#features" },
      { label: "How It Works", href: "#workflow" },
      { label: "Proposed Pricing", href: "#pricing" },
    ],
  },
  {
    heading: "Who It Is For",
    links: [
      { label: "Gyms & Fitness Studios", href: "#features" },
      { label: "Dental Clinics (Next)", href: "#workflow" },
      { label: "Salons (Next)", href: "#pricing" },
    ],
  },
  {
    heading: "Prototype Status",
    links: [
      { label: "Demo Dashboard Preview", href: "#demo-preview" },
      { label: "AI Usage & Plans", href: "#pricing" },
      { label: "Feature Overview", href: "#features" },
    ],
  },
];
