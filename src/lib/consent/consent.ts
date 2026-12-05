"use client";

import { useSyncExternalStore } from "react";

export const CONSENT_STORAGE_KEY = "leadpilot_consent_v1";
export const CONSENT_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 180 days
const CONSENT_CHANGE_EVENT = "leadpilot:consent-changed";
export const OPEN_CONSENT_MODAL_EVENT = "leadpilot:open-consent-modal";

export interface ConsentState {
  version: 1;
  necessary: true;
  analytics: boolean;
  updatedAt: string | null;
}

const DEFAULT_CONSENT: ConsentState = {
  version: 1,
  necessary: true,
  analytics: false,
  updatedAt: null,
};

let cachedRawSnapshot: string | null = null;
let cachedParsedSnapshot: ConsentState = DEFAULT_CONSENT;

function readRawConsentString(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const cookiePrefix = `${CONSENT_STORAGE_KEY}=`;
    const cookieMatch = document.cookie
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith(cookiePrefix));

    if (cookieMatch) {
      return decodeURIComponent(cookieMatch.slice(cookiePrefix.length));
    }
  } catch {
    // Fall back safely to localStorage below if cookies cannot be read.
  }

  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    return null;
  }
}

function parseConsentString(raw: string | null): ConsentState {
  if (!raw) {
    return DEFAULT_CONSENT;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<ConsentState> | null;
    if (!parsed || typeof parsed !== "object") {
      return DEFAULT_CONSENT;
    }

    return {
      version: 1,
      necessary: true,
      analytics: parsed.analytics === true,
      updatedAt:
        typeof parsed.updatedAt === "string" && parsed.updatedAt.trim()
          ? parsed.updatedAt
          : null,
    };
  } catch {
    return DEFAULT_CONSENT;
  }
}

/** Returns the current client consent preference snapshot cleanly without throwing. */
export function getSavedConsent(): ConsentState {
  const raw = readRawConsentString();
  if (raw === cachedRawSnapshot) {
    return cachedParsedSnapshot;
  }
  cachedRawSnapshot = raw;
  cachedParsedSnapshot = parseConsentString(raw);
  return cachedParsedSnapshot;
}

/** Returns true only when optional analytics consent is explicitly granted. */
export function isAnalyticsConsentGranted(): boolean {
  const consent = getSavedConsent();
  return Boolean(consent.updatedAt && consent.analytics === true);
}

/** Persists user privacy/cookie choices in a first-party cookie and localStorage. */
export function saveConsentPreferences(analytics: boolean): ConsentState {
  const next: ConsentState = {
    version: 1,
    necessary: true,
    analytics: Boolean(analytics),
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    const serialized = JSON.stringify(next);
    cachedRawSnapshot = serialized;
    cachedParsedSnapshot = next;

    try {
      const secureFlag =
        window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${CONSENT_STORAGE_KEY}=${encodeURIComponent(
        serialized
      )}; Path=/; Max-Age=${CONSENT_COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secureFlag}`;
    } catch {
      // Ignore cookie write errors in locked-down browser modes.
    }

    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota / privacy mode errors.
    }

    window.dispatchEvent(
      new CustomEvent(CONSENT_CHANGE_EVENT, { detail: next })
    );
  }

  return next;
}

/** Withdraws all optional consent categories while keeping strictly necessary state active. */
export function withdrawOptionalConsent(): ConsentState {
  return saveConsentPreferences(false);
}

/** Dispatches a global event prompting ConsentManager to open its preferences dialog. */
export function openConsentModal(): void {
  if (typeof window === "undefined") {
    return;
  }
  window.dispatchEvent(new CustomEvent(OPEN_CONSENT_MODAL_EVENT));
}

/**
 * Consent-gated optional analytics dispatcher: runs `handler` ONLY when the user
 * has explicitly granted optional analytics consent, and safely no-ops otherwise.
 */
export function runWithAnalyticsConsent(
  handler: () => void
): boolean {
  if (!isAnalyticsConsentGranted()) {
    return false;
  }
  handler();
  return true;
}

function subscribeConsent(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === CONSENT_STORAGE_KEY) {
      callback();
    }
  };

  window.addEventListener(CONSENT_CHANGE_EVENT, callback);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(CONSENT_CHANGE_EVENT, callback);
    window.removeEventListener("storage", handleStorage);
  };
}

const NOOP_CLIENT_SUBSCRIBE = () => () => {};

/** Hydration-safe hook returning whether the client has mounted and live ConsentState. */
export function useConsentState(): {
  hydrated: boolean;
  consent: ConsentState;
} {
  const hydrated = useSyncExternalStore(
    NOOP_CLIENT_SUBSCRIBE,
    () => true,
    () => false
  );
  const consent = useSyncExternalStore(
    subscribeConsent,
    getSavedConsent,
    () => DEFAULT_CONSENT
  );

  return { hydrated, consent };
}
