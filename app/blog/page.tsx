// app/blog/page.tsx — Biblioteca hub, www.aloshealth.com/blog
//
// Statically generated at build time. Filtering and search run in the
// browser (GuideBrowser); the Suspense fallback is the full, unfiltered grid,
// which is what ends up in the static HTML.

import { Suspense } from "react";
import type { Metadata } from "next";
import BlogHero from "@/components/blog/BlogHero";
import GuideBrowser from "@/components/blog/GuideBrowser";
import GuideGrid from "@/components/blog/GuideGrid";
import ResourceCards from "@/components/blog/ResourceCards";
import { getAllArticles } from "@/lib/blog";
import { BLOG_HUB_PATH, SITE_URL } from "@/lib/blog-shared";

const TITLE = "Guias práticos do PCN | Biblioteca Alos";
const DESCRIPTION =
  "Guias, artigos e casos práticos para aplicar o Processo de Cuidado Nutricional na Alos.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}${BLOG_HUB_PATH}` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${BLOG_HUB_PATH}`,
    siteName: "Alos Health",
    locale: "pt_PT",
    type: "website",
  },
};

export default function BlogHubPage() {
  const articles = getAllArticles();

  return (
    <>
      <BlogHero />

      <section id="guias" aria-labelledby="guias-title" className="mx-auto max-w-6xl scroll-mt-8 px-6 pt-16 md:pt-20">
        <h2 id="guias-title" className="font-serif text-3xl tracking-tight text-primary-dark md:text-4xl">
          Todos os guias
        </h2>
        <Suspense fallback={<GuideGrid articles={articles} />}>
          <GuideBrowser articles={articles} />
        </Suspense>
      </section>

      <ResourceCards />
    </>
  );
}
