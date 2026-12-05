import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

const ALLOWED_OTP_TYPES = new Set<string>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

/** Ensures redirect target is a relative path starting with a single "/". */
function getSafeRedirectPath(rawNext: string | null, requestOrigin: string): string {
  if (
    !rawNext ||
    !rawNext.startsWith("/") ||
    rawNext.startsWith("//") ||
    rawNext.startsWith("/\\")
  ) {
    return "/dashboard";
  }

  try {
    const resolved = new URL(rawNext, requestOrigin);
    if (resolved.origin !== requestOrigin) {
      return "/dashboard";
    }
    return `${resolved.pathname}${resolved.search}${resolved.hash}`;
  } catch {
    return "/dashboard";
  }
}

function redirectWithError(requestUrl: URL, message: string): NextResponse {
  const loginUrl = new URL("/login", requestUrl.origin);
  loginUrl.searchParams.set("error", message);
  return NextResponse.redirect(loginUrl);
}

/** Verifies Supabase email confirmation token_hash links and redirects safely. */
export async function GET(request: NextRequest) {
  const requestUrl = request.nextUrl;
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const type = requestUrl.searchParams.get("type");
  const nextPath = getSafeRedirectPath(
    requestUrl.searchParams.get("next"),
    requestUrl.origin
  );

  if (!tokenHash || !type || !ALLOWED_OTP_TYPES.has(type)) {
    return redirectWithError(
      requestUrl,
      "Invalid or incomplete confirmation link. Please try signing in or requesting a new link."
    );
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({
      type: type as EmailOtpType,
      token_hash: tokenHash,
    });

    if (error) {
      return redirectWithError(
        requestUrl,
        error.message || "Could not verify your email confirmation link."
      );
    }

    return NextResponse.redirect(new URL(nextPath, requestUrl.origin));
  } catch {
    return redirectWithError(
      requestUrl,
      "Unable to verify your confirmation link right now. Please try again."
    );
  }
}
