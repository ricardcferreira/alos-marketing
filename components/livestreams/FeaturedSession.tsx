"use client";

// components/livestreams/FeaturedSession.tsx
//
// The next upcoming session, highlighted in the hero (mockup: large
// thumbnail, coloured bar with date and time pills and a round arrow).
// Picks the session by the current time in the browser, so it moves on to
// the following session as soon as one ends. With nothing scheduled it shows
// a short notice instead.

import { ChevronRight } from "lucide-react";
import SessionThumbnail from "@/components/livestreams/SessionThumbnail";
import {
  formatSessionDate,
  formatSessionTime,
  sessionStatus,
  sortSessions,
  type LiveSession,
} from "@/lib/livestreams-shared";
import { isExternal } from "@/lib/site-links";
import { useNow } from "@/lib/use-now";

const BAR = {
  blue: { bar: "bg-alos-blue-light", pill: "border-alos-blue text-alos-blue", arrow: "bg-alos-blue" },
  green: { bar: "bg-alos-green-light", pill: "border-alos-green text-alos-green", arrow: "bg-alos-green" },
} as const;

export default function FeaturedSession({
  sessions,
  buildTime,
  fallbackHref,
}: {
  sessions: LiveSession[];
  buildTime: number;
  /** Where to send people when nothing is scheduled (e.g. the Slack invite). */
  fallbackHref?: string;
}) {
  const now = useNow(buildTime);
  const next = sortSessions(sessions, now).find((s) => sessionStatus(s, now) === "upcoming");

  if (!next) {
    return (
      <div className="flex aspect-[16/9] flex-col items-center justify-center rounded-2xl border border-border bg-cream-light px-6 text-center">
        <span className="font-serif text-2xl text-primary-dark md:text-3xl">Próxima sessão em breve</span>
        {fallbackHref && (
          <a
            href={fallbackHref}
            {...(isExternal(fallbackHref) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="mt-4 text-sm text-primary-dark underline underline-offset-4"
          >
            Saiba primeiro no grupo do Slack
          </a>
        )}
      </div>
    );
  }

  const tone = BAR[next.tone];
  const pill = `rounded-full border px-3 py-1 text-sm font-semibold ${tone.pill}`;

  return (
    <a
      href={next.lumaUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group block overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-dark"
    >
      <span className="sr-only">Próxima sessão (registo no Luma, abre numa nova janela): </span>
      <SessionThumbnail session={next} size="lg" />
      <div className={`flex items-center gap-2 px-4 py-3 ${tone.bar}`}>
        <time dateTime={next.startIso} className={pill}>
          {formatSessionDate(next.startIso)}
        </time>
        <span className={pill}>{formatSessionTime(next.startIso)}</span>
        {next.draft && (
          <span className="rounded-full bg-alos-yellow border-alos-brown border px-3 py-1 text-sm font-semibold text-alos-brown">Rascunho</span>
        )}
        <span
          aria-hidden="true"
          className={`ml-auto flex size-9 items-center justify-center rounded-full text-white ${tone.arrow}`}
        >
          <ChevronRight className="size-5" />
        </span>
      </div>
    </a>
  );
}
