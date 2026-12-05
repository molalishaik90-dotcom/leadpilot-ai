"use client";

import { useSyncExternalStore } from "react";
import { LEGAL_COPYRIGHT_YEAR } from "@/lib/legal";

const NOOP_SUBSCRIBE = () => () => {};

/** Hydration-safe and cacheComponents-safe current year display. */
export function CurrentYear() {
  const year = useSyncExternalStore(
    NOOP_SUBSCRIBE,
    () => String(new Date().getFullYear()),
    () => String(LEGAL_COPYRIGHT_YEAR)
  );
  return <>{year}</>;
}
