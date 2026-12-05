import { SplashLoader } from "@/components/ui/SplashLoader";

/** Instant root route loading state for standalone mobile and initial navigation. */
export default function RootLoading() {
  return <SplashLoader label="Loading LeadPilot AI..." />;
}
