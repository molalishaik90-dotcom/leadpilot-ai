"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Lock, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ConsentPreferencesButton } from "@/components/consent/ConsentPreferencesButton";
import { Badge } from "@/components/ui/Badge";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ActionButton } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";

const MIN_PASSWORD_LENGTH = 8;

/** Email + password sign-up page with client-side validation and confirmation notice. */
export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedLegal, setAcceptedLegal] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      setErrorMessage(
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`
      );
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    if (!acceptedLegal) {
      setErrorMessage(
        "Please tick the consent box to confirm you are 18+ and accept our Terms & Conditions and Privacy Policy."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/confirm`,
        },
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setSuccessMessage(
        "Account created! Please check your email and click the confirmation link to activate your account."
      );
      setPassword("");
      setConfirmPassword("");
    } catch {
      setErrorMessage(
        "Something went wrong while creating your account. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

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

        <section className="glass-panel rounded-2xl p-6 sm:p-8">
          <div className="text-center">
            <Badge variant="accent" className="mb-3">
              LeadPilot AI Account
            </Badge>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
              Create your account
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              Sign up with your email and a password of at least 8 characters.
            </p>
          </div>

          {errorMessage && (
            <div
              id="signup-form-error"
              role="alert"
              className="mt-6 flex items-start gap-2.5 rounded-xl border border-red-400/35 bg-red-500/10 p-3.5 text-sm text-red-200"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-300"
                aria-hidden="true"
              />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage ? (
            <div
              role="status"
              className="mt-6 rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-5 text-sm text-emerald-100"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold text-emerald-50">
                    Check your email
                  </p>
                  <p className="mt-1.5 leading-relaxed text-emerald-200">
                    {successMessage}
                  </p>
                </div>
              </div>
              <Link
                href="/login"
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-300 transition-colors hover:text-sky-200"
              >
                Go to sign in
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-sm font-medium text-slate-200"
                >
                  Email address{" "}
                  <span aria-hidden="true" className="text-sky-300">
                    *
                  </span>
                </label>
                <div className="relative mt-1.5">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
                    aria-hidden="true"
                  />
                  <input
                    id="signup-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    required
                    aria-invalid={Boolean(errorMessage)}
                    aria-describedby={
                      errorMessage ? "signup-form-error" : undefined
                    }
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="you@studio.com"
                    className="h-11 w-full rounded-xl border border-slate-700/80 bg-slate-950/75 pl-10 pr-4 text-sm text-slate-50 placeholder:text-slate-400 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-sm font-medium text-slate-200"
                >
                  Password{" "}
                  <span aria-hidden="true" className="text-sky-300">
                    *
                  </span>
                </label>
                <div className="relative mt-1.5">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
                    aria-hidden="true"
                  />
                  <input
                    id="signup-password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={MIN_PASSWORD_LENGTH}
                    required
                    aria-invalid={Boolean(errorMessage)}
                    aria-describedby={
                      errorMessage
                        ? "signup-password-hint signup-form-error"
                        : "signup-password-hint"
                    }
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="Minimum 8 characters"
                    className="h-11 w-full rounded-xl border border-slate-700/80 bg-slate-950/75 pl-10 pr-4 text-sm text-slate-50 placeholder:text-slate-400 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
                  />
                </div>
                <p
                  id="signup-password-hint"
                  className="mt-1 text-xs text-slate-300"
                >
                  Use at least {MIN_PASSWORD_LENGTH} characters.
                </p>
              </div>

              <div>
                <label
                  htmlFor="signup-confirm-password"
                  className="block text-sm font-medium text-slate-200"
                >
                  Confirm password{" "}
                  <span aria-hidden="true" className="text-sky-300">
                    *
                  </span>
                </label>
                <div className="relative mt-1.5">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
                    aria-hidden="true"
                  />
                  <input
                    id="signup-confirm-password"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    minLength={MIN_PASSWORD_LENGTH}
                    required
                    aria-invalid={Boolean(errorMessage)}
                    aria-describedby={
                      errorMessage ? "signup-form-error" : undefined
                    }
                    value={confirmPassword}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="Re-enter your password"
                    className="h-11 w-full rounded-xl border border-slate-700/80 bg-slate-950/75 pl-10 pr-4 text-sm text-slate-50 placeholder:text-slate-400 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-700/80 bg-slate-950/60 p-3.5">
                <div className="flex items-start gap-3">
                  <input
                    id="signup-legal-consent"
                    name="legalConsent"
                    type="checkbox"
                    checked={acceptedLegal}
                    onChange={(event) => {
                      setAcceptedLegal(event.target.checked);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    required
                    aria-invalid={Boolean(errorMessage)}
                    aria-describedby={
                      errorMessage ? "signup-form-error" : undefined
                    }
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-600 bg-slate-900 accent-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                  />
                  <label
                    htmlFor="signup-legal-consent"
                    className="cursor-pointer text-xs leading-relaxed text-slate-200"
                  >
                    I confirm I am 18 years or older and agree to the{" "}
                    <Link
                      href="/terms"
                      className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 transition-colors hover:text-sky-200"
                    >
                      Terms &amp; Conditions
                    </Link>
                    ,{" "}
                    <Link
                      href="/privacy"
                      className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 transition-colors hover:text-sky-200"
                    >
                      Privacy Policy
                    </Link>
                    ,{" "}
                    <Link
                      href="/cookies"
                      className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 transition-colors hover:text-sky-200"
                    >
                      Cookie Policy
                    </Link>
                    , and{" "}
                    <Link
                      href="/refund-policy"
                      className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 transition-colors hover:text-sky-200"
                    >
                      Refund Policy
                    </Link>
                    .{" "}
                    <span aria-hidden="true" className="text-sky-300">
                      *
                    </span>
                  </label>
                </div>
              </div>

              <ActionButton
                type="submit"
                variant="primary"
                disabled={isSubmitting}
                className="mt-2 w-full"
              >
                {isSubmitting ? "Creating account..." : "Create Account"}
                {!isSubmitting && (
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                )}
              </ActionButton>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-slate-300">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-sky-300 transition-colors hover:text-sky-200"
            >
              Sign in
            </Link>
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-300">
            <Link
              href="/privacy"
              className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
            >
              Privacy Policy
            </Link>
            <span aria-hidden="true">·</span>
            <Link
              href="/terms"
              className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
            >
              Terms
            </Link>
            <span aria-hidden="true">·</span>
            <ConsentPreferencesButton className="text-xs" />
          </div>
        </section>
      </Container>
    </main>
  );
}
