"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const MAX_BUSINESS_NAME_LENGTH = 80;
const ALLOWED_BUSINESS_TYPES = new Set<string>(["gym"]);

export interface OnboardingActionState {
  error: string | null;
}

/** Validates onboarding inputs server-side and creates the user's organization via RPC. */
export async function createOrganizationAction(
  _prevState: OnboardingActionState,
  formData: FormData
): Promise<OnboardingActionState> {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    redirect("/login");
  }

  const rawName = formData.get("businessName");
  const rawType = formData.get("businessType");

  const businessName = typeof rawName === "string" ? rawName.trim() : "";
  const businessType = typeof rawType === "string" ? rawType.trim() : "";

  if (!businessName) {
    return { error: "Please enter your business name." };
  }

  if (businessName.length > MAX_BUSINESS_NAME_LENGTH) {
    return {
      error: `Business name must be ${MAX_BUSINESS_NAME_LENGTH} characters or fewer.`,
    };
  }

  if (!ALLOWED_BUSINESS_TYPES.has(businessType)) {
    return { error: "Please select a valid business type." };
  }

  const { data: existingMembership } = await supabase
    .from("memberships")
    .select("organization_id")
    .eq("user_id", userData.user.id)
    .limit(1)
    .maybeSingle();

  if (existingMembership) {
    redirect("/dashboard");
  }

  let hasRpcFailure = false;

  try {
    const { error: rpcError } = await supabase.rpc("create_organization", {
      p_name: businessName,
      p_business_type: businessType,
    });

    if (rpcError) {
      hasRpcFailure = true;
    }
  } catch {
    hasRpcFailure = true;
  }

  if (hasRpcFailure) {
    return {
      error:
        "We could not create your workspace right now. Please check your details and try again.",
    };
  }

  redirect("/dashboard");
}
