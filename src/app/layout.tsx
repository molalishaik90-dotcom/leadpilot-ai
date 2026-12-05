import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { ConsentManager } from "@/components/consent/ConsentManager";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#070b14",
};

export const metadata: Metadata = {
  title: "LeadPilot AI — Lead Management & AI Follow-Up Platform",
  description:
    "Manage leads, generate personalized AI follow-ups, schedule follow-up reminders, and track customer conversions for gyms, fitness studios, dental clinics, and salons.",
  appleWebApp: {
    capable: true,
    title: "LeadPilot AI",
    statusBarStyle: "black-translucent",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col selection:bg-sky-400/25 selection:text-sky-100">
        {children}
        <ConsentManager />
      </body>
    </html>
  );
}
