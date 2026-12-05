// app/blog/alosbooks/[slug]/page.tsx — article template
//
// Statically generated for every article in content/blog/alosbooks/.
// Unknown slugs (and drafts in production) return 404.

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import BlogToc from "@/components/blog/BlogToc";
import { getArticle, getArticleSlugs } from "@/lib/blog";
import {
  BLOG_HUB_PATH,
  SITE_URL,
  articleUrl,
  formatDate,
  type BlogArticle,
} from "@/lib/blog-shared";
import "@/app/blog/article.css";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return getArticleSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return {};

  const url = `${SITE_URL}${articleUrl(article.slug)}`;
  const image = article.heroImage ?? article.image;
  return {
    title: `${article.title} | Biblioteca Alos`,
    description: article.description,
    alternates: { canonical: url },
    robots: article.draft ? { index: false, follow: false } : undefined,
    openGraph: {
      type: "article",
      url,
      title: article.title,
      description: article.description,
      siteName: "Alos Health",
      locale: "pt_PT",
      publishedTime: article.date,
      modifiedTime: article.updated ?? article.date,
      authors: article.author ? [article.author.name] : undefined,
      images: image ? [{ url: `${SITE_URL}${image}` }] : undefined,
    },
  };
}

function structuredData(article: BlogArticle) {
  const url = `${SITE_URL}${articleUrl(article.slug)}`;
  const image = article.heroImage ?? article.image;
  const data: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: article.title,
      description: article.description,
      inLanguage: "pt-PT",
      datePublished: article.date,
      dateModified: article.updated ?? article.date,
      mainEntityOfPage: url,
      ...(image ? { image: `${SITE_URL}${image}` } : {}),
      ...(article.author ? { author: { "@type": "Person", name: article.author.name } } : {}),
      publisher: { "@type": "Organization", name: "Alos Health", url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Biblioteca", item: `${SITE_URL}${BLOG_HUB_PATH}` },
        { "@type": "ListItem", position: 2, name: article.title, item: url },
      ],
    },
  ];
  if (article.faq.length > 0) {
    data.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: article.faq.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    });
  }
  // Escape "<" so article text can never close the script tag.
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export default async function ArticlePage({ params }: { params: Params }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const heroImage = article.heroImage ?? article.image;
  const hasToc = article.toc.length > 0;
  const next = article.nextArticle;

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(article) }} />

      {article.draft && (
        <p className="mt-0 bg-alos-yellow px-6 py-2 text-center text-sm text-alos-brown">
          Rascunho — esta página não aparece em produção.
        </p>
      )}

      {/* Header band */}
      <header className="bg-cream">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-12 md:grid-cols-2 md:py-16">
          <div>
            <nav aria-label="Localização" className="text-sm text-primary-dark">
              <ol className="flex flex-wrap items-center gap-2">
                <li>
                  <Link href={BLOG_HUB_PATH} className="hover:text-primary-dark/70">
                    Biblioteca
                  </Link>
                </li>
                <li className="text-primary-dark/70" aria-hidden="true">›</li>
                <li>{article.category}</li>
              </ol>
            </nav>

            <h1 className="mt-6 font-serif text-4xl leading-tight tracking-tight text-primary-dark md:text-5xl">
              {article.title}
            </h1>

            <div className="mt-8 flex items-center gap-3">
              {article.author?.avatar && (
                <div className="relative size-11 shrink-0 overflow-hidden rounded-full bg-white">
                  <Image src={article.author.avatar} alt="" fill sizes="44px" className="object-cover" />
                </div>
              )}
              <div className="text-sm text-primary-dark">
                {article.author && <span className="block font-medium">{article.author.name}</span>}
                <span className="block text-primary-dark/70">
                  <time dateTime={article.date}>{formatDate(article.date)}</time> · {article.readTime}
                </span>
              </div>
            </div>
          </div>

          {heroImage && (
            <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-white">
              <Image
                src={heroImage}
                alt={article.imageAlt ?? ""}
                fill
                priority
                sizes="(min-width: 1152px) 1104px, 100vw"
                className="object-cover"
              />
            </div>
          )}
        </div>
      </header>

      {/* Body: Índice + content */}
      <div
        className={`mx-auto grid max-w-6xl gap-12 px-6 py-16 md:py-20 ${
          hasToc ? "lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-20" : ""
        }`}
      >
        {hasToc && (
          <aside className="lg:sticky lg:top-8 lg:self-start">
            <details className="rounded-xl border border-border bg-cream p-4 lg:hidden">
              <summary className="cursor-pointer font-medium text-primary-dark">Índice</summary>
              <ol className="mt-4 space-y-2">
                {article.toc.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} className="text-sm text-primary-dark/80 hover:text-primary-dark">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ol>
            </details>
            <div className="hidden lg:block">
              <BlogToc items={article.toc} />
            </div>
          </aside>
        )}

        <div className="alos-article max-w-2xl" dangerouslySetInnerHTML={{ __html: article.html }} />
      </div>

      {/* Próximo Artigo */}
      {next && (
        <section aria-labelledby="proximo-title" className="mx-auto max-w-6xl px-6 pb-24 md:pb-32">
          <h2 id="proximo-title" className="font-serif text-3xl tracking-tight text-primary-dark md:text-4xl">
            Próximo Artigo
          </h2>
          <Link
            href={articleUrl(next.slug)}
            className="group mt-8 flex items-end justify-between gap-6 rounded-2xl bg-alos-green-light p-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-dark md:p-8"
          >
            <div>
              <span className="inline-block rounded-lg border border-alos-green px-3 py-1 text-sm font-medium text-alos-green">
                {next.category}
              </span>
              <span className="mt-6 block max-w-xl font-serif text-2xl leading-tight tracking-tight text-primary-dark md:text-3xl">
                {next.title}
              </span>
            </div>
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-cream-light text-primary-dark"
            >
              <ChevronRight className="size-7 ml-0.5" />
            </span>
          </Link>
        </section>
      )}
    </article>
  );
}
