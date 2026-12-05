"use server";

import { revalidatePath } from "next/cache";
import { stripControlChars } from "@/lib/security/input";
import { checkPublicLeadBurstLimit } from "@/lib/security/rate-limit";
import { createClient } from "@/lib/supabase/server";
import { validateLeadInput } from "@/app/dashboard/types";

const MAX_SLUG_LENGTH = 120;
const SLUG_ALLOWED_REGEX = /^[a-z0-9][a-z0-9-_]*$/i;

export interface PublicLeadActionState {
  error: string | null;
  success: boolean;
}

function normalizeSubmitError(message: string | undefined): string {
  const lowered = (message ?? "").toLowerCase();

  if (
    lowered.includes("limit") ||
    lowered.includes("quota") ||
    lowered.includes("plan")
  ) {
    return "This gym is currently at its enquiry limit. Please reach out to them directly on WhatsApp or phone.";
  }

  if (lowered.includes("not found") || lowered.includes("invalid slug")) {
    return "We could not find this gym's enquiry page. Please double-check the link.";
  }

  return "Unable to submit your enquiry right now. Please try again.";
}

/**
 * Public Server Action validating visitor enquiry inputs and submitting via
 * the SECURITY DEFINER `submit_public_lead` RPC without requiring a service role key.
 */
export async function submitPublicLeadAction(
  _prevState: PublicLeadActionState,
  formData: FormData
): Promise<PublicLeadActionState> {
  // Silently ignore bot submissions that populate hidden honeypot inputs.
  const rawFax = formData.get("company_fax");
  const rawWebsite = formData.get("website_url");
  if (
    (typeof rawFax === "string" && rawFax.trim().length > 0) ||
    (typeof rawWebsite === "string" && rawWebsite.trim().length > 0)
  ) {
    return { error: null, success: true };
  }

  const rawSlug = formData.get("slug");
  const slug =
    typeof rawSlug === "string" && rawSlug.length <= 256
      ? stripControlChars(rawSlug)
      : "";

  if (
    !slug ||
    slug.length > MAX_SLUG_LENGTH ||
    !SLUG_ALLOWED_REGEX.test(slug)
  ) {
    return {
      error: "Invalid gym link. Please reopen the enquiry page and try again.",
      success: false,
    };
  }

  const validation = validateLeadInput(formData);
  if (!validation.ok) {
    return {
      error: validation.error,
      success: false,
    };
  }

  if (formData.get("dpdpConsent") !== "accepted") {
    return {
      error:
        "Please tick the consent checkbox so the gym can contact you about your trial enquiry.",
      success: false,
    };
  }

  const phoneDigits = validation.data.phone.replace(/\D/g, "");
  const burstCheck = checkPublicLeadBurstLimit(slug, phoneDigits);
  if (!burstCheck.allowed) {
    return {
      error:
        burstCheck.message ??
        "Too many enquiries were sent quickly. Please wait a moment and try again.",
      success: false,
    };
  }

  const supabase = await createClient();

  try {
    const { data, error } = await supabase.rpc("submit_public_lead", {
      p_slug: slug,
      p_name: validation.data.name,
      p_phone: validation.data.phone,
      p_source: validation.data.source,
      p_notes: validation.data.notes,
    });

    if (error) {
      return {
        error: normalizeSubmitError(error.message),
        success: false,
      };
    }

    if (
      typeof data === "object" &&
      data !== null &&
      "ok" in data &&
      (data as { ok?: unknown }).ok === false
    ) {
      const rpcError = (data as { error?: unknown }).error;
      return {
        error:
          typeof rpcError === "string" && rpcError.trim()
            ? normalizeSubmitError(rpcError)
            : "Unable to submit your enquiry right now. Please try again.",
        success: false,
      };
    }
  } catch {
    return {
      error: "Unable to submit your enquiry right now. Please try again.",
      success: false,
    };
  }

  revalidatePath("/dashboard");
  return { error: null, success: true };
}
