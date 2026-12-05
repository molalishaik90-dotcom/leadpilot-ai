"use server";

import { redirect } from "next/navigation";
import { normalizeTextInput } from "@/lib/security/input";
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

  const nameResult = normalizeTextInput(formData.get("businessName"), {
    preserveNewlines: false,
    maxRawScan: 300,
  });
  const businessName = nameResult.text;
  const businessTypeResult = normalizeTextInput(formData.get("businessType"), {
    preserveNewlines: false,
    maxRawScan: 40,
  });
  const businessType = businessTypeResult.text;

  if (!businessName) {
    return { error: "Please enter your business name." };
  }

  if (nameResult.tooLarge || businessName.length > MAX_BUSINESS_NAME_LENGTH) {
    return {
      error: `Business name must be ${MAX_BUSINESS_NAME_LENGTH} characters or fewer.`,
    };
  }

  if (!/[\p{L}\p{N}]/u.test(businessName)) {
    return { error: "Please enter a valid business name." };
  }

  if (businessTypeResult.tooLarge || !ALLOWED_BUSINESS_TYPES.has(businessType)) {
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
