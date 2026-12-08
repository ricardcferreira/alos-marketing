// app/comunidade/page.tsx — www.aloshealth.com/comunidade
//
// Hub for the nutritionist community: Slack invite, Biblioteca, live sessions
// and FAQ. FAQ text lives in content/comunidade/faq.json; questions without
// an answer are hidden in production and flagged in development.

import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import NavBar from "@/components/home-page/NavBar";
import Footer from "@/components/home-page/Foot";
import FaqAccordion, { type FaqEntry } from "@/components/comunidade/FaqAccordion";
import FeatureCard from "@/components/comunidade/FeatureCard";
import { alosButton } from "@/components/ui/alos-button";
import { SITE_LINKS, isExternal } from "@/lib/site-links";
import faqData from "@/content/comunidade/faq.json";

const SITE_URL = "https://www.aloshealth.com";
const PATH = "/comunidade";
const TITLE = "Comunidade Alos | Reimagine a sua prática clínica";
const DESCRIPTION =
  "Junte-se aos nutricionistas que estão a moldar o futuro da Alos: grupo no Slack, guias práticos do PCN e sessões mensais ao vivo.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}${PATH}` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${PATH}`,
    siteName: "Alos Health",
    locale: "pt_PT",
    type: "website",
  },
};

const SHOW_UNANSWERED = process.env.NODE_ENV !== "production";

export default function ComunidadePage() {
  const faq = (faqData as FaqEntry[]).filter((item) => SHOW_UNANSWERED || item.answer.trim() !== "");
  const answered = faq.filter((item) => item.answer.trim() !== "");
  const slack = SITE_LINKS.slackCommunity;

  const faqJsonLd =
    answered.length > 0
      ? JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: answered.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }).replace(/</g, "\\u003c")
      : null;

  return (
    <main className="min-h-screen bg-cream-light">
      {faqJsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd }} />}
      <NavBar />

      {/* The NavBar floats over the top of the page; this keeps the hero clear of it. */}
      <div aria-hidden="true" className="h-28 md:h-32" />

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-12 md:grid-cols-[1fr_420px] md:py-16">
        <div>
          <img 
            src="/logos/alos-comunidade-logo.svg" 
            alt="Alos Health Logo" 
            className="w-auto h-[20px] md:h-[24px] object-contain shrink-0" 
          />
          <h1 className="mt-6 font-serif text-5xl leading-[1.05] tracking-tight text-primary-dark md:text-6xl">
            Reimagine a sua <br></br>prática clínica
          </h1>
          <p className="mt-8 max-w-lg text-base leading-relaxed text-primary-dark md:text-lg">
            Faça parte da nossa comunidade que junta todos os nutricionistas que estão a moldar o futuro da
            plataforma.
          </p>
          {slack && (
            <a
              href={slack}
              {...(isExternal(slack) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={`mt-8 ${alosButton({ variant: "green" })}`}
            >
              Entrar no Slack
              <ArrowRight aria-hidden="true" className="size-4" />
            </a>
          )}
        </div>
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-cream">
          <Image
            src="/square/community.webp"
            alt="Duas profissionais de saúde a conversar no exterior de um hospital"
            fill
            priority
            sizes="(min-width: 768px) 420px, 90vw"
            className="object-cover"
          />
        </div>
      </section>

      {/* Biblioteca + Sessões ao vivo */}
      <section aria-label="Recursos da comunidade" className="mx-auto max-w-6xl px-6 py-12 md:py-20">
        <div className="grid gap-4 md:grid-cols-2">
          <FeatureCard
            image="/landscape/books.webp"
            title="Biblioteca Alos"
            text="Aprenda a tirar partido da plataforma em minutos. Vídeos curtos e guias práticos sobre cada etapa do Processo de Cuidado Nutricional."
            cta="Explorar guias"
            href="/biblioteca"
          />
          <FeatureCard
            image="/landscape/livestreams.webp"
            title="Sessões ao vivo"
            text="Junte-se às nossas sessões mensais para ver casos práticos na plataforma, conhecer novidades e trocar ideias com colegas."
            cta="Reservar lugar"
            href="/livestreams"
          />
        </div>
      </section>

      {/* FAQ */}
      {faq.length > 0 && (
        <section aria-labelledby="faq-title" className="mx-auto max-w-5xl px-6 pb-24 pt-8 md:pb-32 md:pt-12">
          <h2 id="faq-title" className="font-serif text-4xl tracking-tight text-primary-dark md:text-6xl">
            Perguntas frequentes
          </h2>
          <div className="mt-10">
            <FaqAccordion items={faq} />
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
}
