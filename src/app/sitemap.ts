/**
 * @module src/app/sitemap.ts
 * @description Dynamic XML sitemap covering public marketing pages and published cohorts.
 */
import type { MetadataRoute } from "next";
import prisma from "@/lib/prisma";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://sikshalive.online").replace(/\/$/, "");
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/courses`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/first-year`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/masterclasses`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${baseUrl}/ambassadors`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/leaderboard`, lastModified: now, changeFrequency: "daily", priority: 0.7 },
    { url: `${baseUrl}/id-card`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${baseUrl}/verify`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/refund-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  try {
    const publishedCourses = await prisma.course.findMany({
      where: { isPublished: true },
      select: { slug: true, updatedAt: true },
      take: 200,
    });

    const courseEntries: MetadataRoute.Sitemap = publishedCourses.map((c) => ({
      url: `${baseUrl}/courses/${c.slug}`,
      lastModified: c.updatedAt,
      changeFrequency: "weekly",
      priority: 0.85,
    }));

    return [...staticRoutes, ...courseEntries];
  } catch {
    return staticRoutes;
  }
}
