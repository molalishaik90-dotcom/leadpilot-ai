import type { MetadataRoute } from "next";

/** Web App Manifest enabling mobile PWA installation on Chrome and Safari. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LeadPilot AI",
    short_name: "LeadPilot",
    description: "AI WhatsApp follow-up and lead management for gyms.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#070b14",
    theme_color: "#070b14",
    icons: [
      {
        src: "/icon",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
