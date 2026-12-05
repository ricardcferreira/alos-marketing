// components/blog/ResourceCards.tsx
//
// "Outros Recursos": three coloured cards. Links come from lib/site-links.ts;
// a card whose link is still empty renders without a link.

import { ChevronRight } from "lucide-react";
import { SITE_LINKS, isExternal } from "@/lib/site-links";

const TONES = {
  green: { card: "bg-alos-green-light", tag: "border-alos-green text-alos-green" },
  blue: { card: "bg-alos-blue-light", tag: "border-alos-blue text-alos-blue" },
  yellow: { card: "bg-alos-yellow", tag: "border-alos-brown text-alos-brown" },
} as const;

const RESOURCES: {
  tag: string;
  title: string;
  text: string;
  href: string;
  tone: keyof typeof TONES;
}[] = [
  {
    tag: "Especialistas",
    title: "Demonstração prática",
    text: "Percorra um breve caso clínico com um especialista Alos para dar os primeiros passos ou acelerar a sua aprendizagem.",
    href: SITE_LINKS.specialistDemo,
    tone: "green",
  },
  {
    tag: "Comunidade",
    title: "Entre no grupo do Slack",
    text: "Troque experiências com colegas, tire dúvidas com os fundadores e sugira novas funcionalidades.",
    href: SITE_LINKS.slackCommunity,
    tone: "blue",
  },
  {
    // Mockup tag was "Casos Clínicos"; renamed to match the content.
    // Session length left out until 30 vs 45 minutes is agreed.
    tag: "Sessões ao vivo",
    title: "Assista às sessões ao vivo",
    text: "Participe nas nossas sessões mensais com demonstrações reais na plataforma, novidades e Q&A.",
    href: SITE_LINKS.liveSessions,
    tone: "yellow",
  },
];

export default function ResourceCards() {
  return (
    <section aria-labelledby="recursos-title" className="mx-auto max-w-6xl px-6 pt-24 md:pt-32">
      <h2 id="recursos-title" className="font-serif text-3xl tracking-tight text-primary-dark md:text-4xl">
        Outros Recursos
      </h2>

      <ul className="mt-10 grid gap-6 md:grid-cols-3">
        {RESOURCES.map((r) => {
          const tone = TONES[r.tone];
          const body = (
            <>
              <span className={`self-start rounded-lg border px-3 py-1 text-base font-medium ${tone.tag}`}>{r.tag}</span>
              <h3 className="mt-5 font-serif text-3xl leading-tight tracking-tight text-primary-dark">
                {r.title}
              </h3>
              <p className="mt-10 text-base leading-relaxed text-primary-dark">{r.text}</p>
              {r.href && (
                <span
                  aria-hidden="true"
                  className="mt-auto flex size-11 items-center justify-center self-end rounded-full bg-cream-light text-primary-dark"
                >
                  <ChevronRight className="size-8 ml-0.5" />
                </span>
              )}
            </>
          );
          const cardClass = `group flex h-full min-h-[24rem] flex-col rounded-2xl p-6 ${tone.card}`;

          return (
            <li key={r.title}>
              {r.href ? (
                <a
                  href={r.href}
                  {...(isExternal(r.href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className={`${cardClass} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-dark`}
                >
                  {body}
                </a>
              ) : (
                <div className={cardClass}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
