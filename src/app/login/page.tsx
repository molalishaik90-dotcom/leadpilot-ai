"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, Lock, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ConsentPreferencesButton } from "@/components/consent/ConsentPreferencesButton";
import { Badge } from "@/components/ui/Badge";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ActionButton } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";

const MIN_PASSWORD_LENGTH = 8;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const visibleError = formError ?? (hasSubmitted ? null : urlError);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasSubmitted(true);
    setFormError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setFormError("Please enter your email address.");
      return;
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      setFormError(
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setFormError(error.message);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setFormError("Unable to sign in right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="glass-panel rounded-2xl p-6 sm:p-8">
      <div className="text-center">
        <Badge variant="accent" className="mb-3">
          LeadPilot AI Workspace
        </Badge>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
          Sign in to your account
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Enter your email and password to open your dashboard.
        </p>
      </div>

      {visibleError && (
        <div
          id="login-form-error"
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-xl border border-red-400/35 bg-red-500/10 p-3.5 text-sm text-red-200"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-red-300"
            aria-hidden="true"
          />
          <span>{visibleError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-medium text-slate-200"
          >
            Email address <span aria-hidden="true" className="text-sky-300">*</span>
          </label>
          <div className="relative mt-1.5">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
              aria-hidden="true"
            />
            <input
              id="login-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              aria-invalid={Boolean(visibleError)}
              aria-describedby={visibleError ? "login-form-error" : undefined}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="you@studio.com"
              className="h-11 w-full rounded-xl border border-slate-700/80 bg-slate-950/75 pl-10 pr-4 text-sm text-slate-50 placeholder:text-slate-400 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-sm font-medium text-slate-200"
          >
            Password <span aria-hidden="true" className="text-sky-300">*</span>
          </label>
          <div className="relative mt-1.5">
            <Lock
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
              aria-hidden="true"
            />
            <input
              id="login-password"
              name="password"
              type="password"
              autoComplete="current-password"
              minLength={MIN_PASSWORD_LENGTH}
              required
              aria-invalid={Boolean(visibleError)}
              aria-describedby={visibleError ? "login-form-error" : undefined}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="Enter your password"
              className="h-11 w-full rounded-xl border border-slate-700/80 bg-slate-950/75 pl-10 pr-4 text-sm text-slate-50 placeholder:text-slate-400 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
            />
          </div>
        </div>

        <ActionButton
          type="submit"
          variant="primary"
          disabled={isSubmitting}
          className="mt-2 w-full"
        >
          {isSubmitting ? "Signing in..." : "Sign In"}
          {!isSubmitting && (
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          )}
        </ActionButton>
      </form>

      <p className="mt-6 text-center text-sm text-slate-300">
        Don&apos;t have an account yet?{" "}
        <Link
          href="/signup"
          className="font-semibold text-sky-300 transition-colors hover:text-sky-200"
        >
          Sign up
        </Link>
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-center text-xs text-slate-300">
        <Link href="/privacy" className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200">
          Privacy Policy
        </Link>
        <span aria-hidden="true">·</span>
        <Link href="/terms" className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200">
          Terms
        </Link>
        <span aria-hidden="true">·</span>
        <Link href="/cookies" className="text-sky-300 underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200">
          Cookies
        </Link>
        <span aria-hidden="true">·</span>
        <ConsentPreferencesButton className="text-xs" />
      </div>
    </section>
  );
}

/** Email + password login page wrapped in Suspense for Next.js 16 searchParams. */
export default function LoginPage() {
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
              Loading sign-in form...
            </div>
          }
        >
          <LoginForm />
        </Suspense>
      </Container>
    </main>
  );
}
