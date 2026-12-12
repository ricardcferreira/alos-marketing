// app/blog/alosbooks/[slug]/page.tsx — article template
//
// Statically generated for every article in content/blog/alosbooks/.
// Unknown slugs (and drafts in production) return 404.
// Articles with "video" in their front matter show the video in the hero.

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight, Play } from "lucide-react";
import BlogToc from "@/components/blog/BlogToc";
import FaqAccordion from "@/components/comunidade/FaqAccordion";
import StudyDownload from "@/components/blog/StudyDownload";
import VideoFacades from "@/components/blog/VideoFacades";
import { alosButton } from "@/components/ui/alos-button";
import { getArticle, getArticleSlugs } from "@/lib/blog";
import {
  BLOG_HUB_PATH,
  SITE_URL,
  articleUrl,
  formatDate,
  type BlogArticle,
} from "@/lib/blog-shared";
import "@/app/biblioteca/article.css";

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
  const image = article.ogImage ?? article.heroImage ?? article.image;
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
  if (article.video) {
    data.push({
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name: article.title,
      description: article.description,
      inLanguage: "pt-PT",
      uploadDate: article.video.uploadDate ?? article.date,
      ...(article.video.duration ? { duration: article.video.duration } : {}),
      ...(image ? { thumbnailUrl: [`${SITE_URL}${image}`] } : {}),
      embedUrl: `https://www.youtube-nocookie.com/embed/${article.video.youtubeId}`,
    });
  }
  const answered = article.faq.filter((item) => item.answer !== "");
  if (answered.length > 0) {
    data.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: answered.map((item) => ({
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

  // Unanswered questions show "Resposta por definir" locally and on staging,
  // and are left out in production.
  const showUnanswered = process.env.NODE_ENV !== "production" || process.env.BLOG_SHOW_DRAFTS === "true";
  const faq = article.faq.filter((item) => showUnanswered || item.answer !== "");

  // Próximo Artigo card colour follows the next article's category, as in the mockups.
  const nextTone =
    next?.category === "Fluxo de Trabalho"
      ? { card: "bg-alos-blue-light", tag: "border-alos-blue text-alos-blue" }
      : { card: "bg-alos-green-light", tag: "border-alos-green text-alos-green" };

  // Cover and play button fade out once VideoFacades marks the frame as playing.
  const hideWhenPlaying = "transition-opacity duration-300 [.is-playing_&]:invisible [.is-playing_&]:opacity-0";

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
                <li aria-hidden="true">›</li>
                <li>{article.category}</li>
              </ol>
            </nav>

            <h1 className="mt-6 max-w-[20ch] text-balance font-serif text-4xl leading-tight tracking-tight text-primary-dark md:text-5xl">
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

            {article.download?.gated && (
              <StudyDownload
                label={article.download.label}
                href={article.download.href}
                studyName={article.download.studyName}
                gateTitle={article.download.gateTitle}
              />
            )}
            {article.download && !article.download.gated && (
              <a
                href={article.download.href}
                {...(article.download.href.startsWith("/")
                  ? { download: "" }
                  : { target: "_blank", rel: "noopener noreferrer" })}
                className={`mt-8 ${alosButton({ variant: "green" })}`}
              >
                {article.download.label}
                <ArrowRight aria-hidden="true" className="size-4" />
              </a>
            )}
          </div>

          {article.video ? (
            // Video guide: one click plays in place. The cover lets clicks
            // through to the player (pointer-events-none).
              <div className="video-frame relative overflow-hidden rounded-2xl bg-cream" style={{ aspectRatio: article.video.aspectRatio ?? "16 / 9" }}
            >
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${article.video.youtubeId}?rel=0&playsinline=1`}
                title={article.title}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                className="absolute inset-0 size-full border-0"
              />
              {heroImage && (
                <>
                  <Image
                    src={heroImage}
                    alt=""
                    fill
                    priority
                    sizes="(min-width: 1152px) 528px, (min-width: 768px) 45vw, 90vw"
                    className={`pointer-events-none object-cover ${hideWhenPlaying}`}
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-1/2 top-1/2 flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-cream-light shadow-lg ${hideWhenPlaying}`}
                  >
                    <Play className="ml-0.5 size-4 fill-primary-dark text-primary-dark" />
                  </span>
                </>
              )}
            </div>
          ) : (
            heroImage && (
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-white">
                <Image
                  src={heroImage}
                  alt={article.imageAlt ?? ""}
                  fill
                  priority
                  sizes="(min-width: 1152px) 528px, (min-width: 768px) 45vw, 90vw"
                  className={article.imageFit === "contain" ? "object-contain p-4" : "object-cover"}
                />
              </div>
            )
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
            <div className="rounded-xl border border-border p-4 lg:hidden">
              <div className="font-medium text-primary-dark">Índice</div>
              <ol className="mt-4 space-y-2">
                {article.toc.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} className="text-sm text-primary-dark/80 hover:text-primary-dark">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
            <div className="hidden lg:block">
              <BlogToc items={article.toc} />
            </div>
          </aside>
        )}

        <div className="alos-article max-w-2xl" dangerouslySetInnerHTML={{ __html: article.html }} />
      </div>

      {/* Listens for clicks on any video (hero or body) and hides its cover. */}
      <VideoFacades />

      {/* Perguntas Frequentes: full width, below the article */}
      {faq.length > 0 && (
        <section aria-labelledby="faq-title" className="mx-auto max-w-6xl px-6 py-12 md:py-20">
          <h2 id="faq-title" className="font-serif text-3xl tracking-tight text-primary-dark md:text-4xl">
            Perguntas Frequentes
          </h2>
          <div className="mt-8">
            <FaqAccordion items={faq} />
          </div>
        </section>
      )}

      {/* Próximo Artigo */}
      {next && (
        <section aria-labelledby="proximo-title" className="mx-auto max-w-6xl px-6 pb-24 md:pb-32">
          <h2 id="proximo-title" className="font-serif text-3xl tracking-tight text-primary-dark md:text-4xl">
            Próximo Artigo
          </h2>
          <Link
            href={articleUrl(next.slug)}
            className={`group mt-8 flex items-end justify-between gap-6 rounded-2xl bg-linear-to-r ${nextTone.card} p-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-dark md:p-8`}
          >
            <div>
              <span className={`inline-block font-medium rounded-lg border px-3 py-1 text-sm ${nextTone.tag}`}>
                {next.category}
              </span>
              <span className="mt-6 block max-w-xl font-serif text-2xl leading-tight tracking-tight text-primary-dark md:text-3xl">
                {next.title}
              </span>
            </div>
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-primary-dark"
            >
              <ChevronRight className="size-7.5 ml-0.5" />
            </span>
          </Link>
        </section>
      )}
    </article>
  );
}