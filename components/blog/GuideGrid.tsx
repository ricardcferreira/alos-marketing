// components/blog/GuideGrid.tsx
//
// Plain grid of guide cards. Used by GuideBrowser, and on its own as the
// server-rendered fallback, so the full list is in the static HTML that
// search engines read.

import GuideCard from "@/components/blog/GuideCard";
import type { BlogArticleMeta } from "@/lib/blog-shared";

export default function GuideGrid({ articles }: { articles: BlogArticleMeta[] }) {
  return (
    <ul className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-[repeat(2,17.5rem)] lg:grid-cols-[repeat(3,17.5rem)]">
      {articles.map((article) => (
        <li key={article.slug}>
          <GuideCard article={article} />
        </li>
      ))}
    </ul>
  );
}
