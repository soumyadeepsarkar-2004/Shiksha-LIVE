/**
 * @module src/app/manifest.ts
 * @description Web App Manifest enabling Progressive Web App installation on desktop and mobile.
 */
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SikshaLive — Live Academic & Cohort Learning",
    short_name: "SikshaLive",
    description:
      "Structured live cohorts, interactive masterclasses, Daily Practice Problems, and verifiable digital credentials.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FAFBF8",
    theme_color: "#084036",
    categories: ["education", "productivity"],
    icons: [
      {
        src: "/brand/sikshalive-mark-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/brand/sikshalive-mark-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
