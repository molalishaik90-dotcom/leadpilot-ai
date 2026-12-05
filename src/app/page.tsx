import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { CtaBanner } from "@/components/sections/CtaBanner";
import { Features } from "@/components/sections/Features";
import { Hero } from "@/components/sections/Hero";
import { PricingPreview } from "@/components/sections/PricingPreview";
import { Workflow } from "@/components/sections/Workflow";

/** Public marketing landing page for LeadPilot AI. */
export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Workflow />
        <Features />
        <PricingPreview />
        <CtaBanner />
      </main>
      <Footer />
    </div>
  );
}
