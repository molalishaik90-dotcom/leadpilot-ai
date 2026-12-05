"use client";

import Link from "next/link";
import { useActionState, useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, Building2, ChevronDown, Tag } from "lucide-react";
import { ConsentPreferencesButton } from "@/components/consent/ConsentPreferencesButton";
import { Badge } from "@/components/ui/Badge";
import { ActionButton } from "@/components/ui/ButtonLink";
import {
  createOrganizationAction,
  type OnboardingActionState,
} from "./actions";

const MAX_BUSINESS_NAME_LENGTH = 80;
const INITIAL_STATE: OnboardingActionState = { error: null };

/** Dark navy onboarding form invoking the server-side create_organization RPC action. */
export function OnboardingForm() {
  const [state, formAction, isPending] = useActionState(
    createOrganizationAction,
    INITIAL_STATE
  );
  const [businessName, setBusinessName] = useState("");
  const [clientError, setClientError] = useState<string | null>(null);

  const visibleError = clientError ?? state.error;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const trimmed = businessName.trim();

    if (!trimmed) {
      event.preventDefault();
      setClientError("Please enter your business name.");
      return;
    }

    if (trimmed.length > MAX_BUSINESS_NAME_LENGTH) {
      event.preventDefault();
      setClientError(
        `Business name must be ${MAX_BUSINESS_NAME_LENGTH} characters or fewer.`
      );
      return;
    }

    setClientError(null);
  }

  return (
    <section className="glass-panel rounded-2xl p-6 sm:p-8">
      <div className="text-center">
        <Badge variant="accent" className="mb-3">
          Workspace Setup
        </Badge>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
          Set up your business
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Tell us about your gym or fitness studio to create your LeadPilot AI
          workspace.
        </p>
      </div>

      {visibleError && (
        <div
          id="onboarding-form-error"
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

      <form
        action={formAction}
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 space-y-4"
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="business-name"
              className="block text-sm font-medium text-slate-200"
            >
              Business name{" "}
              <span aria-hidden="true" className="text-sky-300">
                *
              </span>
            </label>
            <span
              id="business-name-hint"
              className="font-mono text-xs text-slate-300"
            >
              {businessName.trim().length}/{MAX_BUSINESS_NAME_LENGTH}
            </span>
          </div>
          <div className="relative mt-1.5">
            <Building2
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
              aria-hidden="true"
            />
            <input
              id="business-name"
              name="businessName"
              type="text"
              required
              maxLength={MAX_BUSINESS_NAME_LENGTH}
              aria-invalid={Boolean(visibleError)}
              aria-describedby={
                visibleError
                  ? "business-name-hint onboarding-form-error"
                  : "business-name-hint"
              }
              value={businessName}
              onChange={(event) => {
                setBusinessName(event.target.value);
                if (clientError) setClientError(null);
              }}
              placeholder="e.g. IronPeak Fitness Studio"
              className="h-11 w-full rounded-xl border border-slate-700/80 bg-slate-950/75 pl-10 pr-4 text-sm text-slate-50 placeholder:text-slate-400 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="business-type"
            className="block text-sm font-medium text-slate-200"
          >
            Business type{" "}
            <span aria-hidden="true" className="text-sky-300">
              *
            </span>
          </label>
          <div className="relative mt-1.5">
            <Tag
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
              aria-hidden="true"
            />
            <select
              id="business-type"
              name="businessType"
              defaultValue="gym"
              required
              className="h-11 w-full cursor-pointer appearance-none rounded-xl border border-slate-700/80 bg-slate-950/75 pl-10 pr-10 text-sm text-slate-50 focus:border-sky-400 focus:outline-2 focus:outline-sky-400/30"
            >
              <option value="gym" className="bg-slate-950 text-slate-50">
                Gym
              </option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-300"
              aria-hidden="true"
            />
          </div>
        </div>

        <ActionButton
          type="submit"
          variant="primary"
          disabled={isPending}
          className="mt-2 w-full"
        >
          {isPending ? "Creating workspace..." : "Continue to Dashboard"}
          {!isPending && (
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          )}
        </ActionButton>
      </form>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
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
          Terms &amp; Conditions
        </Link>
        <span aria-hidden="true">·</span>
        <ConsentPreferencesButton className="text-xs" />
      </div>
    </section>
  );
}
