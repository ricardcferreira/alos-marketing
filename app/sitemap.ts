// app/sitemap.ts → www.aloshealth.com/sitemap.xml
//
// Main pages plus every published Biblioteca article (drafts are left out in
// production). Rebuilt on every deploy, so new articles are added
// automatically.

import type { MetadataRoute } from "next";
import { getAllArticles } from "@/lib/blog";
import { SITE_URL, articleUrl } from "@/lib/blog-shared";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/livestreams`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/comunidade`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/lp/estudo-piloto`, changeFrequency: "monthly", priority: 0.6 },
  ];

  const articles: MetadataRoute.Sitemap = getAllArticles()
    .filter((a) => !a.draft)
    .map((a) => ({
      url: `${SITE_URL}${articleUrl(a.slug)}`,
      lastModified: a.updated ?? a.date,
      changeFrequency: "monthly",
      priority: 0.8,
    }));

  return [...pages, ...articles];
}
