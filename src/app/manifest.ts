import type { MetadataRoute } from "next";

/** Web App Manifest enabling fast mobile PWA launch on iOS and Android. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LeadPilot AI",
    short_name: "LeadPilot",
    description: "AI WhatsApp follow-up and lead management for gyms.",
    start_url: "/",
    display: "standalone",
    background_color: "#050914",
    theme_color: "#050914",
    icons: [
      {
        src: "/icon-192.png?v=2",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png?v=2",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png?v=2",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
