import type { MetadataRoute } from "next";
import { SITE } from "@/lib/content";
import { pageConf } from "@/lib/pages";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date("2026-12-17");
  const prio = (k: string) => (k === "service" ? 0.9 : k === "legal" ? 0.3 : 0.7);
  return [
    { url: SITE, lastModified: now, changeFrequency: "monthly", priority: 1 },
    ...pageConf.map((p) => ({
      url: `${SITE}/${p.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: prio(p.kind),
      images: p.hero ? [`${SITE}${p.hero.src}`] : undefined,
    })),
  ];
}
