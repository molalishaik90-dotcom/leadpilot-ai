import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Container } from "@/components/ui/Container";
import { PublicLeadForm } from "./PublicLeadForm";

interface PublicJoinRouteProps {
  params: Promise<{ slug: string }>;
}

interface PublicOrgRpcRow {
  name?: string | null;
  slug?: string | null;
}

async function PublicJoinContent({ params }: PublicJoinRouteProps) {
  await connection();

  const { slug: rawSlug } = await params;
  const slug = typeof rawSlug === "string" ? rawSlug.trim() : "";

  if (!slug) {
    notFound();
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_public_org_by_slug", {
    p_slug: slug,
  });

  if (error) {
    notFound();
  }

  const record = (Array.isArray(data) ? data[0] : data) as
    | PublicOrgRpcRow
    | null
    | undefined;
  const gymName =
    typeof record?.name === "string" ? record.name.trim() : "";

  if (!gymName) {
    notFound();
  }

  const resolvedSlug =
    typeof record?.slug === "string" && record.slug.trim()
      ? record.slug.trim()
      : slug;

  return <PublicLeadForm slug={resolvedSlug} gymName={gymName} />;
}

/** Public unauthenticated lead capture page for a gym workspace identified by slug. */
export default function PublicJoinPage(props: PublicJoinRouteProps) {
  return (
    <main className="relative flex min-h-screen flex-col justify-center overflow-hidden py-12">
      <div
        aria-hidden="true"
        className="bg-grid-navy pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
      />
      <Container className="relative z-10 max-w-lg">
        <div className="mb-8 flex justify-center">
          <BrandLogo />
        </div>
        <Suspense
          fallback={
            <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-300">
              Loading enquiry form...
            </div>
          }
        >
          <PublicJoinContent params={props.params} />
        </Suspense>
      </Container>
    </main>
  );
}
