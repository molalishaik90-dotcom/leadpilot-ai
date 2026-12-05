import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { LogOut, Settings, ShieldCheck, User } from "lucide-react";
import { ConsentPreferencesButton } from "@/components/consent/ConsentPreferencesButton";
import { CurrentYear } from "@/components/layout/CurrentYear";
import { LEGAL_BRAND_NAME } from "@/lib/legal";
import { createClient } from "@/lib/supabase/server";
import {
  checkAiGenerationQuota,
  toSafeUsageSummary,
} from "@/lib/ai/usage";
import { Badge } from "@/components/ui/Badge";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ActionButton } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { AddLeadForm } from "./AddLeadForm";
import { AiFollowupGenerator } from "./AiFollowupGenerator";
import {
  AnalyticsBreakdownPanel,
  AnalyticsKpiStrip,
} from "./AnalyticsPanel";
import {
  computeDashboardAnalytics,
  type AnalyticsFollowupRecord,
  type AnalyticsLeadRecord,
} from "./analytics";
import { DataPrivacyPanel } from "./DataPrivacyPanel";
import { FollowupsPanel } from "./FollowupsPanel";
import { LeadCaptureLinkPanel } from "./LeadCaptureLinkPanel";
import { LeadsList } from "./LeadsList";
import { PlanUsagePanel } from "./PlanUsagePanel";
import {
  getDefaultIstDateTimeLocal,
  getKolkataDayBoundsUtc,
  mapFollowupRows,
  parseUtcTimestampMs,
  sanitizeSearchQuery,
  type FollowupRow,
  type LeadRow,
  type RawFollowupRecord,
} from "./types";

async function signOutAction() {
  "use server";

  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

async function AuthenticatedDashboard({
  searchParams,
}: Pick<PageProps<"/dashboard">, "searchParams">) {
  await connection();

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    redirect("/login");
  }

  const { data: membership } = await supabase
    .from("memberships")
    .select("organization_id, organizations(name, slug)")
    .eq("user_id", data.user.id)
    .limit(1)
    .maybeSingle();

  if (!membership) {
    redirect("/onboarding");
  }

  const rawOrg = membership.organizations as
    | { name?: string | null; slug?: string | null }
    | Array<{ name?: string | null; slug?: string | null }>
    | null
    | undefined;
  const orgSummary = Array.isArray(rawOrg) ? rawOrg[0] : rawOrg;
  let businessName = orgSummary?.name ?? null;
  let organizationSlug = orgSummary?.slug ?? null;

  if ((!businessName || !organizationSlug) && membership.organization_id) {
    const { data: organization } = await supabase
      .from("organizations")
      .select("name, slug")
      .eq("id", membership.organization_id)
      .maybeSingle();
    businessName = businessName ?? organization?.name ?? null;
    organizationSlug = organizationSlug ?? organization?.slug ?? null;
  }

  const now = new Date();
  const dayBounds = getKolkataDayBoundsUtc(now);
  const defaultDueAt = getDefaultIstDateTimeLocal(now);

  const resolvedSearchParams = await searchParams;
  const searchQuery = sanitizeSearchQuery(resolvedSearchParams.q);

  let leadsQuery = supabase
    .from("leads")
    .select("id, name, phone, notes, source, status, created_at")
    .eq("organization_id", membership.organization_id)
    .order("created_at", { ascending: false })
    .limit(100);

  if (searchQuery) {
    leadsQuery = leadsQuery.or(
      `name.ilike.%${searchQuery}%,phone.ilike.%${searchQuery}%`
    );
  }

  // Fetch Overdue + Due Today in full (never crowded out by Upcoming),
  // and fetch Upcoming with a separate small limit.
  const currentAndOverdueQuery = supabase
    .from("followups")
    .select(
      "id, lead_id, due_at, note, is_done, completed_at, created_at, leads(name, phone)"
    )
    .eq("organization_id", membership.organization_id)
    .eq("is_done", false)
    .lt("due_at", dayBounds.startOfTomorrowUtc)
    .order("due_at", { ascending: true });

  const upcomingQuery = supabase
    .from("followups")
    .select(
      "id, lead_id, due_at, note, is_done, completed_at, created_at, leads(name, phone)"
    )
    .eq("organization_id", membership.organization_id)
    .eq("is_done", false)
    .gte("due_at", dayBounds.startOfTomorrowUtc)
    .order("due_at", { ascending: true })
    .limit(25);

  const analyticsLeadsQuery = supabase
    .from("leads")
    .select("status, source, created_at", { count: "exact" })
    .eq("organization_id", membership.organization_id);

  const analyticsFollowupsQuery = supabase
    .from("followups")
    .select("is_done, due_at")
    .eq("organization_id", membership.organization_id);

  const [
    leadsResult,
    currentAndOverdueResult,
    upcomingResult,
    aiQuota,
    analyticsLeadsResult,
    analyticsFollowupsResult,
  ] = await Promise.all([
    leadsQuery,
    currentAndOverdueQuery,
    upcomingQuery,
    checkAiGenerationQuota(supabase, membership.organization_id),
    analyticsLeadsQuery,
    analyticsFollowupsQuery,
  ]);

  const analytics = computeDashboardAnalytics(
    (analyticsLeadsResult.data ?? []) as AnalyticsLeadRecord[],
    (analyticsFollowupsResult.data ?? []) as AnalyticsFollowupRecord[],
    now
  );
  const hasAnalyticsError =
    Boolean(analyticsLeadsResult.error) ||
    Boolean(analyticsFollowupsResult.error);

  const totalOrganizationLeads =
    typeof analyticsLeadsResult.count === "number"
      ? analyticsLeadsResult.count
      : analytics.totalLeads;

  const initialAiUsage = toSafeUsageSummary(aiQuota);
  const leads: LeadRow[] = leadsResult.data ?? [];
  const currentAndOverdueRows = mapFollowupRows(
    (currentAndOverdueResult.data ?? []) as RawFollowupRecord[]
  );
  const upcomingRows = mapFollowupRows(
    (upcomingResult.data ?? []) as RawFollowupRecord[]
  );

  const overdue: FollowupRow[] = [];
  const dueToday: FollowupRow[] = [];

  for (const row of currentAndOverdueRows) {
    const dueMs = parseUtcTimestampMs(row.due_at);
    if (!Number.isNaN(dueMs) && dueMs < dayBounds.startOfTodayMs) {
      overdue.push(row);
    } else {
      dueToday.push(row);
    }
  }

  return (
    <div className="space-y-6">
      <section className="glass-panel rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Badge variant="emerald" className="mb-3">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Authenticated Session
            </Badge>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
              Welcome
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-300">
              <User className="h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
              <span>{data.user.email}</span>
              {businessName && (
                <>
                  <span aria-hidden="true" className="text-slate-400">
                    ·
                  </span>
                  <span className="font-medium text-sky-300">{businessName}</span>
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/dashboard/settings"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/70 px-4 py-2 text-sm font-semibold text-slate-100 transition-colors hover:border-sky-400/50 hover:bg-slate-800/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              <Settings className="h-4 w-4 text-sky-300" aria-hidden="true" />
              Settings &amp; Privacy
            </Link>
            <form action={signOutAction}>
              <ActionButton type="submit" variant="secondary">
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Log out
              </ActionButton>
            </form>
          </div>
        </div>
      </section>

      <AnalyticsKpiStrip analytics={analytics} hasError={hasAnalyticsError} />

      <FollowupsPanel
        overdue={overdue}
        dueToday={dueToday}
        upcoming={upcomingRows}
        hasError={
          Boolean(currentAndOverdueResult.error) || Boolean(upcomingResult.error)
        }
        leads={leads}
        defaultDueAt={defaultDueAt}
        serverIstDate={dayBounds.todayIstDate}
        nextIstMidnightMs={dayBounds.startOfTomorrowMs}
      />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <AddLeadForm />
          <AiFollowupGenerator
            leads={leads}
            gymName={businessName}
            initialUsage={initialAiUsage}
          />
        </div>
        <div className="lg:col-span-7">
          <LeadsList
            leads={leads}
            gymName={businessName}
            hasError={Boolean(leadsResult.error)}
            searchQuery={searchQuery}
            defaultDueAt={defaultDueAt}
            initialAiUsage={initialAiUsage}
          />
        </div>
      </div>

      <AnalyticsBreakdownPanel
        analytics={analytics}
        hasError={hasAnalyticsError}
      />

      <LeadCaptureLinkPanel
        slug={organizationSlug}
        businessName={businessName}
      />

      <PlanUsagePanel
        planId={aiQuota.planTier}
        leadsUsed={totalOrganizationLeads}
        aiDraftsUsed={aiQuota.usedThisPeriod}
        hasError={Boolean(analyticsLeadsResult.error)}
      />

      <DataPrivacyPanel
        userEmail={data.user.email ?? ""}
        organizationId={membership.organization_id}
        businessName={businessName}
      />
    </div>
  );
}

/** Protected lead management dashboard verifying user and organization server-side. */
export default function DashboardPage(props: PageProps<"/dashboard">) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="glass-navbar sticky top-0 z-50">
        <Container className="flex h-18 items-center justify-between gap-2 sm:gap-4">
          <BrandLogo />
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/dashboard/settings"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:px-3 sm:py-2 sm:text-sm"
            >
              <Settings className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
              Settings
            </Link>
            <span className="hidden shrink-0 sm:inline-flex">
              <Badge variant="accent" className="whitespace-nowrap">
                Workspace Dashboard
              </Badge>
            </span>
          </div>
        </Container>
      </header>

      <main className="relative flex flex-1 py-10 sm:py-12">
        <div
          aria-hidden="true"
          className="bg-grid-navy pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
        />
        <Container className="relative z-10 max-w-6xl">
          <Suspense
            fallback={
              <div className="glass-panel rounded-2xl p-8 text-sm text-slate-300">
                Verifying your session...
              </div>
            }
          >
            <AuthenticatedDashboard searchParams={props.searchParams} />
          </Suspense>
        </Container>
      </main>

      <footer className="border-t border-slate-800/80 bg-[#040711]/90 py-5">
        <Container className="flex max-w-6xl flex-col items-start justify-between gap-3 text-xs text-slate-300 sm:flex-row sm:items-center">
          <p>
            © <CurrentYear /> {LEGAL_BRAND_NAME}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy" className="transition-colors hover:text-sky-300">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-sky-300">
              Terms &amp; Conditions
            </Link>
            <Link href="/cookies" className="transition-colors hover:text-sky-300">
              Cookie Policy
            </Link>
            <Link href="/refund-policy" className="transition-colors hover:text-sky-300">
              Refund Policy
            </Link>
            <Link href="/data-deletion" className="transition-colors hover:text-sky-300">
              Data Deletion
            </Link>
            <ConsentPreferencesButton className="text-xs" />
          </div>
        </Container>
      </footer>
    </div>
  );
}
