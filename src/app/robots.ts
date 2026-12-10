/**
 * @module src/app/robots.ts
 * @description Search engine crawler directives keeping private portals and APIs unindexed.
 */
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://sikshalive.online").replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/courses", "/courses/", "/verify", "/id-card", "/leaderboard", "/contact"],
        disallow: ["/admin", "/api/", "/learn/", "/dashboard", "/profile", "/login", "/register"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
