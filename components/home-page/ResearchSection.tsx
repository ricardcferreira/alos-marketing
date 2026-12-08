// components/home-page/ResearchSection.tsx
//
// Homepage block: the Tempo de Cuidar headline and figures, then the latest
// Biblioteca articles. Server component: it reads the articles at build
// time, so app/page.tsx must stay a server component (no "use client").
// New articles appear here automatically; drafts never do in production.

import Link from "next/link";
import { getAllArticles } from "@/lib/blog";
import { BLOG_HUB_PATH, articleUrl } from "@/lib/blog-shared";

const STUDY_URL = articleUrl("estudo-tempo-de-cuidar");
const LATEST_COUNT = 3;

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

/** "2026-11-25" → "Nov 2026", the format the homepage already used. */
function monthYear(iso: string): string {
  const [year, month] = iso.split("-");
  return `${MONTHS[Number(month) - 1]} ${year}`;
}

const stats = [
  {
    value: "57,8%",
    boldText: "Reportam",
    text: "que o registo em texto livre bloqueia a análise sistemática de dados",
  },
  {
    value: "51,0%",
    boldText: "Afirmam que os sistemas hospitalares",
    text: 'são "superficiais no detalhe clínico"',
  },
  {
    value: "41,3%",
    boldText: "Indicam o tratamento de dados",
    text: "como a etapa que mais tempo consome",
  },
];

export default function StudySection() {
  const latest = getAllArticles().slice(0, LATEST_COUNT);

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 md:gap-10 lg:px-0">
      {/* 1. Header */}
      <div className="mb-2 flex flex-col items-start justify-between gap-6 md:flex-row md:gap-16">
        <h2 className="font-serif text-3xl leading-tight tracking-tight text-primary-dark md:text-4xl md:leading-[1.1] lg:text-5xl">
          <span className="italic">109 nutricionistas</span> contaram
          <br className="hidden md:block" /> a sua realidade e como veem
          <br className="hidden md:block" /> o futuro da profissão
        </h2>

        <div className="flex w-full flex-col items-start gap-6 md:w-2/5">
          <p className="text-sm leading-relaxed text-primary-dark/80 md:text-base">
            Profissionais de diferentes contextos clínicos: Centros Hospitalares, Unidades Locais de Saúde,
            Clínicas de Saúde, Instituições Particulares de Solidariedade Social, entre outros, todos membros
            efetivos da Ordem dos Nutricionistas.
          </p>
          <Link
            href={STUDY_URL}
            className="inline-flex items-center justify-center rounded-xl border border-alos-brown bg-alos-yellow px-6 py-2.5 text-xs font-medium text-alos-brown transition-colors hover:bg-alos-brown hover:text-white sm:text-sm"
          >
            Ler o estudo
          </Link>
        </div>
      </div>

      {/* 2. Statistics */}
      <div className="grid w-full grid-cols-1 gap-8 rounded-[2rem] bg-alos-brown p-6 md:grid-cols-3 md:gap-12 md:p-12">
        {stats.map((stat) => (
          <div key={stat.value} className="flex flex-col text-cream">
            <span className="text-5xl tracking-tight md:text-7xl">{stat.value}</span>
            <p className="text-sm leading-snug text-cream md:text-base">
              <span className="font-bold text-cream">{stat.boldText}</span> {stat.text}
            </p>
          </div>
        ))}
      </div>

      {/* 3. Últimos artigos — from the Biblioteca */}
      {latest.length > 0 && (
        <div className="flex w-full flex-col rounded-[2rem] bg-cream p-6 md:p-12">
          <h3 className="font-sans text-lg font-semibold tracking-normal text-primary-dark md:text-xl">
            Últimos artigos
          </h3>

          <ul>
            {latest.map((article) => (
              <li key={article.slug} className="border-b border-primary-dark/20">
                <Link
                  href={articleUrl(article.slug)}
                  className="group flex flex-col gap-4 py-6 transition-opacity hover:opacity-70 md:flex-row md:gap-12 md:py-8"
                >
                  <span className="flex w-full flex-col gap-1 md:w-1/4">
                    <span className="text-sm font-bold text-primary-dark">{article.category}</span>
                    <time dateTime={article.date} className="text-xs tracking-tight text-primary-dark/70">
                      {monthYear(article.date)}
                    </time>
                  </span>
                  <span className="flex w-full flex-col gap-2 md:w-3/4">
                    <span className="text-sm font-semibold text-primary-dark md:text-[0.95rem]">
                      {article.title}
                    </span>
                    <span className="text-sm leading-relaxed text-primary-dark md:text-[0.95rem]">
                      {article.description}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-6 md:mt-8">
            <Link
              href={BLOG_HUB_PATH}
              className="text-sm font-semibold text-primary-dark underline underline-offset-4 transition-colors hover:text-primary-dark/70 md:text-[0.95rem]"
            >
              Ver mais
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
