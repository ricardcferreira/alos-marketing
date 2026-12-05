// components/blog/GuideCard.tsx
//
// Framed card from the Biblioteca mockup: beige frame, white inner panel,
// action bar with "Ler artigo completo". The whole card is one link.

import Image from "next/image";
import Link from "next/link";
import { alosButton } from "@/components/ui/alos-button";
import { articleUrl, type BlogArticleMeta } from "@/lib/blog-shared";

export default function GuideCard({ article }: { article: BlogArticleMeta }) {
  return (
    <Link
      href={articleUrl(article.slug)}
            className="group flex h-full flex-col rounded-sm border border-border bg-cream p-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-dark"
    >
      <div className="flex flex-1 flex-col rounded-sm bg-white p-3">
        <div className="relative aspect-[16/9] overflow-hidden rounded-sm bg-cream">
          {article.image && (
            <Image
              src={article.image}
              alt={article.imageAlt ?? ""}
              fill
              sizes="(min-width: 768px) 280px, 90vw"
              className="object-cover"
            />
          )}
          {article.draft && (
            <span className="absolute left-2 top-2 rounded-full bg-alos-yellow px-2 py-0.5 text-xs font-medium text-alos-brown">
              Rascunho
            </span>
          )}
        </div>

        <span className="mt-5 text-sm text-primary-dark">{article.category}</span>
        <h3 className="mt-2 font-serif text-2xl leading-tight tracking-tight text-primary-dark">
          {article.title}
        </h3>

        {article.author && (
          <div className="mt-auto flex items-center gap-3 pt-8">
            <div className="relative size-10 shrink-0 overflow-hidden rounded-full bg-cream">
              {article.author.avatar && (
                <Image src={article.author.avatar} alt="" fill sizes="40px" className="object-cover" />
              )}
            </div>
            <span className="text-sm text-primary-dark">{article.author.name}</span>
          </div>
        )}
      </div>

      <div className="flex justify-end pt-3">
        <span className={alosButton({ variant: "brown", size: "xs" })}>Ler artigo completo</span>
      </div>
    </Link>
  );
}
