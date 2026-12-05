// components/livestreams/SessionCard.tsx
//
// One session. The whole card is a link that opens in a new tab:
//   upcoming  → Luma event ("Registar")
//   recorded  → YouTube video ("Ver gravação")
//   processing (ended, no recording yet) → no link, "Gravação em breve"

import SessionThumbnail from "@/components/livestreams/SessionThumbnail";
import { alosButton } from "@/components/ui/alos-button";
import {
  formatSessionDate,
  formatSessionTime,
  type LiveSession,
  type SessionStatus,
} from "@/lib/livestreams-shared";

const pill = "rounded-full border border-primary-dark px-3 py-1 text-sm font-semibold text-primary-dark";

export default function SessionCard({ session, status }: { session: LiveSession; status: SessionStatus }) {
  const href = status === "upcoming" ? session.lumaUrl : status === "recorded" ? session.youtubeUrl : undefined;
  const actionLabel = status === "upcoming" ? "Registar no evento" : "Ver gravação do evento";

  const body = (
    <>
      <div className="flex flex-1 flex-col rounded-xl bg-white p-3">
        <SessionThumbnail session={session} />
        <div className="mt-5 flex flex-wrap gap-2">
          <time dateTime={session.startIso} className={pill}>
            {formatSessionDate(session.startIso)}
          </time>
          <span className={pill}>{formatSessionTime(session.startIso)}</span>
          {session.draft && (
            <span className="rounded-full bg-alos-yellow border border-alos-brown px-3 py-1 text-sm font-medium text-alos-brown">
              Rascunho
            </span>
          )}
        </div>
        <div className="flex-col flex w-[84%]">
        <h3 className="mt-4 font-serif text-xl leading-tight tracking-tight text-primary-dark">
          {session.title}
        </h3>
        <span className="mt-3 block text-sm leading-relaxed text-primary-dark">{session.description}</span>
        </div>
      </div>
      <div className="flex justify-end pt-3">
        {href ? (
          <span className={alosButton({ variant: "brown", size: "xs" })}>
            {actionLabel}
            <span className="sr-only"> (abre numa nova janela)</span>
          </span>
        ) : (
          <span className="flex h-11 items-center px-2 text-sm text-primary-dark/70">Gravação em breve</span>
        )}
      </div>
    </>
  );

  const frame = "flex h-full flex-col rounded-2xl border border-border bg-cream p-3";

  return href ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${frame} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-dark`}
    >
      {body}
    </a>
  ) : (
    <div className={frame}>{body}</div>
  );
}
