import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Container } from "@/components/ui/Container";
import { OnboardingForm } from "./OnboardingForm";

async function OnboardingGate() {
  await connection();

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    redirect("/login");
  }

  const { data: membership } = await supabase
    .from("memberships")
    .select("organization_id")
    .eq("user_id", data.user.id)
    .limit(1)
    .maybeSingle();

  if (membership) {
    redirect("/dashboard");
  }

  return <OnboardingForm />;
}

/** Protected onboarding page for creating the user's initial business workspace. */
export default function OnboardingPage() {
  return (
    <main className="relative flex min-h-screen flex-col justify-center overflow-hidden py-12">
      <div
        aria-hidden="true"
        className="bg-grid-navy pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
      />
      <Container className="relative z-10 max-w-md">
        <div className="mb-8 flex justify-center">
          <BrandLogo />
        </div>
        <Suspense
          fallback={
            <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-300">
              Checking your workspace...
            </div>
          }
        >
          <OnboardingGate />
        </Suspense>
      </Container>
    </main>
  );
}
