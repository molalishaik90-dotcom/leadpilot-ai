import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Settings, ShieldCheck } from "lucide-react";
import { ConsentPreferencesButton } from "@/components/consent/ConsentPreferencesButton";
import { CurrentYear } from "@/components/layout/CurrentYear";
import { Badge } from "@/components/ui/Badge";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Container } from "@/components/ui/Container";
import { checkAiGenerationQuota } from "@/lib/ai/usage";
import { LEGAL_BRAND_NAME } from "@/lib/legal";
import { createClient } from "@/lib/supabase/server";
import { DataPrivacyPanel } from "../DataPrivacyPanel";
import { LeadCaptureLinkPanel } from "../LeadCaptureLinkPanel";
import { PlanUsagePanel } from "../PlanUsagePanel";

async function AuthenticatedSettingsContent() {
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

  const [aiQuota, leadsCountResult] = await Promise.all([
    checkAiGenerationQuota(supabase, membership.organization_id),
    supabase
      .from("leads")
      .select("id", { count: "exact", head: true })
      .eq("organization_id", membership.organization_id),
  ]);

  const leadsUsed =
    typeof leadsCountResult.count === "number" ? leadsCountResult.count : 0;

  return (
    <div className="space-y-6">
      <section className="glass-panel rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Badge variant="accent" className="mb-3">
              <Settings className="h-3.5 w-3.5" aria-hidden="true" />
              Workspace Settings
            </Badge>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
              Settings &amp; Privacy Controls
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              Manage your public trial link, subscription quotas, cookie consent,
              and DPDP Act account erasure controls.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/75 px-4 py-2 text-sm font-semibold text-slate-100 transition-colors hover:border-sky-400/50 hover:bg-slate-800/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Dashboard
          </Link>
        </div>
      </section>

      <DataPrivacyPanel
        userEmail={data.user.email ?? ""}
        organizationId={membership.organization_id}
        businessName={businessName}
      />

      <LeadCaptureLinkPanel
        slug={organizationSlug}
        businessName={businessName}
      />

      <PlanUsagePanel
        planId={aiQuota.planTier}
        leadsUsed={leadsUsed}
        aiDraftsUsed={aiQuota.usedThisPeriod}
        hasError={Boolean(leadsCountResult.error)}
      />
    </div>
  );
}

/** Protected Workspace Settings page (/dashboard/settings). */
export default function DashboardSettingsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="glass-navbar sticky top-0 z-50">
        <Container className="flex h-18 items-center justify-between gap-2 sm:gap-4">
          <BrandLogo />
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/dashboard"
              className="hidden items-center whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 sm:inline-flex sm:px-3 sm:py-2 sm:text-sm"
            >
              Dashboard
            </Link>
            <Badge variant="emerald" className="shrink-0 whitespace-nowrap">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Settings
            </Badge>
          </div>
        </Container>
      </header>

      <main className="relative flex flex-1 py-10 sm:py-12">
        <div
          aria-hidden="true"
          className="bg-grid-navy pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
        />
        <Container className="relative z-10 max-w-5xl">
          <Suspense
            fallback={
              <div className="glass-panel rounded-2xl p-8 text-sm text-slate-300">
                Loading workspace settings...
              </div>
            }
          >
            <AuthenticatedSettingsContent />
          </Suspense>
        </Container>
      </main>

      <footer className="border-t border-slate-800/80 bg-[#040711]/90 py-5">
        <Container className="flex max-w-5xl flex-col items-start justify-between gap-3 text-xs text-slate-300 sm:flex-row sm:items-center">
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
