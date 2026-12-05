import { SplashLoader } from "@/components/ui/SplashLoader";

/** Instant loading state while protected dashboard session and workspace data stream in. */
export default function DashboardLoading() {
  return <SplashLoader label="Opening your workspace..." />;
}
