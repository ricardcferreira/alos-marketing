// lib/livestreams-shared.ts
//
// Types and helpers for /livestreams that are safe in client components
// (no filesystem access). The loader is lib/livestreams.ts.

export const LIVESTREAMS_PATH = "/livestreams";
export const LISBON_TZ = "Europe/Lisbon";

export interface SessionSpeaker {
  slug: string;
  name: string;
  avatar?: string;
}

export interface LiveSession {
  slug: string;
  title: string;
  /** Opening words of the title shown in italic on the thumbnail. */
  titleEmphasis?: string;
  description: string;
  /** UTC instants, ISO 8601. */
  startIso: string;
  endIso: string;
  speaker: SessionSpeaker | null;
  image?: string;
    /** 16:9 cover for the featured card in the hero (title and photo designed into the image). */
  cover?: string;
  tone: "blue" | "green";
  lumaUrl: string;
  youtubeUrl?: string;
  draft: boolean;
}

export type SessionStatus = "upcoming" | "recorded" | "processing";

/** Registration stays open until the session ends; then the recording takes over. */
export function sessionStatus(session: LiveSession, now: number): SessionStatus {
  if (now < Date.parse(session.endIso)) return "upcoming";
  return session.youtubeUrl ? "recorded" : "processing";
}

/** Upcoming sessions soonest first, then past sessions newest first. */
export function sortSessions(sessions: LiveSession[], now: number): LiveSession[] {
  const upcoming = sessions
    .filter((s) => sessionStatus(s, now) === "upcoming")
    .sort((a, b) => a.startIso.localeCompare(b.startIso));
  const past = sessions
    .filter((s) => sessionStatus(s, now) !== "upcoming")
    .sort((a, b) => b.startIso.localeCompare(a.startIso));
  return [...upcoming, ...past];
}

// Month names written out, so the output never depends on the locale data
// installed on the server.
const MONTHS_PT = ["jan.", "fev.", "mar.", "abr.", "mai.", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."];

/** Calendar parts of an instant in Lisbon time, as numbers. */
function lisbonParts(iso: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: LISBON_TZ,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date(iso));
  const get = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((p) => p.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day"), hour: get("hour"), minute: get("minute") };
}

/** "7 jan. 2027" */
export function formatSessionDate(iso: string): string {
  const p = lisbonParts(iso);
  return `${p.day} ${MONTHS_PT[p.month - 1]} ${p.year}`;
}

/** "20h00" (Lisbon time) */
export function formatSessionTime(iso: string): string {
  const p = lisbonParts(iso);
  return `${String(p.hour).padStart(2, "0")}h${String(p.minute).padStart(2, "0")}`;
}
