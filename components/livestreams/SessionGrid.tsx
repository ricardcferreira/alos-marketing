"use client";

// components/livestreams/SessionGrid.tsx
//
// The page is built once, but "upcoming" vs "past" depends on today's date.
// useNow re-checks against the real clock in the browser (and every minute),
// so a card switches from Luma to YouTube as soon as its session ends.

import SessionCard from "@/components/livestreams/SessionCard";
import { sessionStatus, sortSessions, type LiveSession } from "@/lib/livestreams-shared";
import { useNow } from "@/lib/use-now";

export default function SessionGrid({ sessions, buildTime }: { sessions: LiveSession[]; buildTime: number }) {
  const now = useNow(buildTime);

  return (
    <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {sortSessions(sessions, now).map((session) => (
        <li key={session.slug}>
          <SessionCard session={session} status={sessionStatus(session, now)} />
        </li>
      ))}
    </ul>
  );
}
