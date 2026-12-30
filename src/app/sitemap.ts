import type { MetadataRoute } from "next";
import { getStoreData } from "@/lib/db";

const BASE_URL = "https://www.cottonflare.com";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${BASE_URL}/catalogue`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  try {
    const { categories } = await getStoreData();
    const categoryPages: MetadataRoute.Sitemap = categories.map((cat) => ({
      url: `${BASE_URL}/catalogue?category=${encodeURIComponent(cat.slug)}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));
    return [...staticPages, ...categoryPages];
  } catch {
    return staticPages;
  }
}
