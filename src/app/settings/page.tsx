import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

async function SettingsRedirectGate() {
  await connection();

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    redirect("/login");
  }

  redirect("/dashboard/settings");
  return null;
}

/** Convenience route redirecting authenticated users to /dashboard/settings or /login. */
export default function SettingsRoutePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-sm text-slate-300">
          Redirecting to Settings...
        </div>
      }
    >
      <SettingsRedirectGate />
    </Suspense>
  );
}
