// app/livestreams/page.tsx — www.aloshealth.com/livestreams
//
// Hero with the next session highlighted, then a grid of all sessions.
// Registration happens on Luma, the session on Google Meet, recordings on
// YouTube; this page only links to them.

import type { Metadata } from "next";
import NavBar from "@/components/home-page/NavBar";
import Footer from "@/components/home-page/Foot";
import FeaturedSession from "@/components/livestreams/FeaturedSession";
import SessionGrid from "@/components/livestreams/SessionGrid";
import { getAllSessions } from "@/lib/livestreams";
import { LIVESTREAMS_PATH, type LiveSession } from "@/lib/livestreams-shared";
import { SITE_LINKS, isExternal } from "@/lib/site-links";

const SITE_URL = "https://www.aloshealth.com";
const TITLE = "PCN ao vivo | Sessões mensais Alos Health";
const DESCRIPTION =
  "Sessões mensais em direto com demonstrações de fluxos de trabalho reais, novidades de produto e espaço aberto para discussão.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}${LIVESTREAMS_PATH}` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}${LIVESTREAMS_PATH}`,
    siteName: "Alos Health",
    locale: "pt_PT",
    type: "website",
  },
};

// Event data for sessions still to come at build time. Google ignores past
// events, so a slightly stale list after a session ends is harmless.
function eventData(sessions: LiveSession[], buildTime: number) {
  const events = sessions
    .filter((s) => !s.draft && Date.parse(s.endIso) > buildTime)
    .map((s) => ({
      "@context": "https://schema.org",
      "@type": "Event",
      name: s.title,
      description: s.description,
      startDate: s.startIso,
      endDate: s.endIso,
      inLanguage: "pt-PT",
      isAccessibleForFree: true,
      eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
      eventStatus: "https://schema.org/EventScheduled",
      location: { "@type": "VirtualLocation", url: s.lumaUrl },
      organizer: { "@type": "Organization", name: "Alos Health", url: SITE_URL },
      ...(s.speaker ? { performer: { "@type": "Person", name: s.speaker.name } } : {}),
    }));
  return events.length > 0 ? JSON.stringify(events).replace(/</g, "\\u003c") : null;
}

export default function LivestreamsPage() {
  const sessions = getAllSessions();
  const buildTime = Date.now();
  const events = eventData(sessions, buildTime);
  const slack = SITE_LINKS.slackCommunity;

  return (
    <main className="min-h-screen bg-cream-light">
      {events && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: events }} />}
      <NavBar />

      {/* The NavBar floats over the top of the page; this keeps the hero clear of it. */}
      <div aria-hidden="true" className="h-28 md:h-32" />

      {/* Hero: text on the left, next session highlighted on the right */}
      <section className="bg-cream">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 md:grid-cols-2 md:gap-16 md:py-20">
          <div>
            <span className="inline-block rounded-full border border-primary-dark px-3 py-1 text-sm font-medium text-primary-dark">
              Sessões Mensais
            </span>
            <h1 className="mt-6 font-serif text-5xl leading-none tracking-tight text-primary-dark md:text-6xl">
              PCN ao vivo
            </h1>
            <p className="mt-6 max-w-md text-base leading-relaxed text-primary-dark md:text-lg">
              Demonstrações de fluxos de trabalho reais, novidades de produto e espaço aberto para discussão.
            </p>
          </div>
          <FeaturedSession sessions={sessions} buildTime={buildTime} fallbackHref={slack || undefined} />
        </div>
      </section>

      <section aria-labelledby="sessoes-title" className="mx-auto max-w-6xl px-6 pb-24 pt-16 md:pt-20">
        <h2 id="sessoes-title" className="mb-10 font-serif text-3xl tracking-tight text-primary-dark md:text-4xl">
          Todas as sessões
        </h2>
        {sessions.length > 0 ? (
          <SessionGrid sessions={sessions} buildTime={buildTime} />
        ) : (
          <div className="rounded-2xl border border-border bg-cream px-6 py-16 text-center">
            <p className="mt-0 text-base text-primary-dark">A próxima sessão será anunciada em breve.</p>
            {slack && (
              <a
                href={slack}
                {...(isExternal(slack) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="mt-3 inline-block text-sm text-primary-dark underline underline-offset-4"
              >
                Saiba primeiro no grupo do Slack
              </a>
            )}
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}
