// lib/use-now.ts
//
// Current time, rounded to the minute, for client components that depend on
// "now" (which session is next, which have ended). During the static
// prerender and hydration it returns the build time, so server and browser
// HTML match; right after, it switches to the real clock and re-checks every
// minute.

import { useSyncExternalStore } from "react";

const MINUTE = 60_000;

const subscribe = (onChange: () => void) => {
  const id = window.setInterval(onChange, MINUTE);
  return () => window.clearInterval(id);
};

const currentMinute = () => Math.floor(Date.now() / MINUTE) * MINUTE;

export function useNow(buildTime: number): number {
  return useSyncExternalStore(subscribe, currentMinute, () => buildTime);
}
