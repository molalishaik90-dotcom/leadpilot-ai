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
  { label: "Active Leads", value: "24", note: "Live pipeline" },
  { label: "Follow-Up Reminders Due", value: "7", note: "IST schedule" },
  { label: "AI Drafts Used (Starter)", value: "42 / 100", note: "Monthly quota" },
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
    tagline: "Built for single gyms and independent fitness studios.",
    proposedMonthlyPrice: "₹1,499",
    ctaLabel: "Start Free Trial",
    features: [
      "Up to 150 leads (1 studio workspace)",
      "100 AI WhatsApp follow-up drafts / month",
      "IST follow-up reminder queue",
      "Public /join/[slug] lead capture form & QR poster",
      "Customer conversion analytics",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    tagline: "For growing gyms, fitness clubs, and busy front desks.",
    proposedMonthlyPrice: "₹2,999",
    badge: "Popular",
    highlighted: true,
    ctaLabel: "Start Free Trial",
    features: [
      "Up to 500 leads with pipeline tracking",
      "300 AI WhatsApp follow-up drafts / month",
      "1-click Open in WhatsApp draft handoff",
      "Full stage & acquisition source analytics",
      "Printable front-desk QR poster",
    ],
  },
  {
    id: "business",
    name: "Business",
    tagline: "High-volume workspace for multi-branch gyms and fitness brands.",
    proposedMonthlyPrice: "₹4,999",
    ctaLabel: "Get Started",
    features: [
      "Up to 2,000 leads across campaigns",
      "1,000 AI WhatsApp follow-up drafts / month",
      "Detailed conversion & reminder analytics",
      "Branded public trial booking pages & QR codes",
      "Priority onboarding & support",
    ],
  },
];

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "Product",
    links: [
      { label: "Core Features", href: "#features" },
      { label: "How It Works", href: "#workflow" },
      { label: "Pricing", href: "#pricing" },
    ],
  },
  {
    heading: "Who It Is For",
    links: [
      { label: "Gyms & Fitness Studios", href: "#features" },
      { label: "Personal Training Clubs", href: "#workflow" },
      { label: "Dental & Salons (Next)", href: "#pricing" },
    ],
  },
  {
    heading: "Get Started",
    links: [
      { label: "Start Free Trial", href: "/signup" },
      { label: "Sign In", href: "/login" },
      { label: "Workspace Overview", href: "#workspace-overview" },
    ],
  },
];
