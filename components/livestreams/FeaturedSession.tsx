"use client";

// components/livestreams/FeaturedSession.tsx
//
// The next upcoming session, highlighted in the hero: a 16:9 cover on top
// (designed image with the title built in), then a coloured bar with date
// and time pills and a round arrow. Without a cover it falls back to the
// drawn thumbnail. Picks the session by the current time in the browser, so
// it moves on to the following session as soon as one ends. With nothing
// scheduled it shows a short notice instead.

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
      <div className="flex aspect-video flex-col items-center justify-center rounded-2xl border border-border bg-cream-light px-6 text-center">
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
      <span className="sr-only">Registe-se na próxima sessão (Luma, abre numa nova janela): </span>

      <SessionThumbnail session={next} size="lg" />

            <div className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3 ${tone.bar}`}>
        <span
          aria-hidden="true"
          className={`flex items-center justify-center whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium text-white ${tone.arrow}`}
        >
          <span className="sm:hidden">Registar</span>
          <span className="hidden sm:inline">Registe-se no próximo evento</span>
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <time dateTime={next.startIso} className={pill}>
            {formatSessionDate(next.startIso)}
          </time>
          <span className={pill}>{formatSessionTime(next.startIso)}</span>
          {next.draft && (
            <span className="rounded-full border border-alos-brown bg-alos-yellow px-3 py-1 text-sm font-semibold text-alos-brown">
              Rascunho
            </span>
          )}
        </div>
      </div>
    </a>
  );
}