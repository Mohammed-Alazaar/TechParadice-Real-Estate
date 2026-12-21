import type { MetadataRoute } from "next";
import { getProjects, getResidences } from "@/lib/queries";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/projects`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/residences`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/films`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.7 },
  ];
  try {
    const [projects, residences] = await Promise.all([getProjects(), getResidences()]);
    return [
      ...pages,
      ...projects.map((p) => ({
        url: `${SITE_URL}/projects/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.8,
        images: p.cover ? [p.cover] : undefined,
      })),
      ...residences.map((r) => ({
        url: `${SITE_URL}/residences/${r.slug}`, lastModified: r.updatedAt, changeFrequency: "weekly" as const, priority: 0.8,
        images: r.cover ? [r.cover] : undefined,
      })),
    ];
  } catch {
    return pages;
  }
}
