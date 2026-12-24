import type { MetadataRoute } from "next";
import { fetchJson, getServerApiUrl } from "@/lib/api";
import { CATEGORIES } from "@/lib/categories";
import { SITE_URL } from "@/lib/site";
import type { Bot, Project } from "@/lib/types";

// Rebuilt at most once an hour.
export const revalidate = 3600;

const PAGES: [path: string, priority: number][] = [
  ["/", 1],
  ["/rankings", 0.8],
  ["/temporadas", 0.8],
  ["/agradecimentos", 0.7],
  ["/codes", 0.7],
  ["/vip", 0.5],
  ["/store", 0.5],
  ["/outdoor", 0.5],
  ["/help", 0.4],
  ["/addbot", 0.4],
];

async function list<T>(path: string): Promise<T[]> {
  try {
    const data = await fetchJson<T[]>(`${getServerApiUrl()}${path}`, { next: { revalidate } });
    return Array.isArray(data) ? data : [];
  } catch {
    // Without the API the sitemap still lists the fixed pages.
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [bots, projects, codes] = await Promise.all([
    list<Bot>("/api/public/bots"),
    list<Project>("/api/public/projects"),
    list<{ id: string }>("/api/public/codes"),
  ]);
  const date = (iso?: string) => (iso && !Number.isNaN(Date.parse(iso)) ? new Date(iso) : undefined);
  return [
    ...PAGES.map(([path, priority]) => ({ url: `${SITE_URL}${path}`, changeFrequency: "daily" as const, priority })),
    ...CATEGORIES.map((c) => ({ url: `${SITE_URL}/bots/${c.id}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...bots.map((bot) => ({ url: `${SITE_URL}/bot/${bot.id}`, lastModified: date(bot.addedAt), changeFrequency: "weekly" as const, priority: 0.9 })),
    ...projects.map((p) => ({ url: `${SITE_URL}/projects/${p.id}`, lastModified: date(p.addedAt), changeFrequency: "weekly" as const, priority: 0.7 })),
    ...codes.map((c) => ({ url: `${SITE_URL}/codes/${c.id}`, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
