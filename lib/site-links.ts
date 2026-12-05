// lib/site-links.ts
//
// External destinations used across the Biblioteca, Livestreams and
// Comunidade pages. Fill in the empty ones; a card or button whose link is
// empty renders without a link instead of pointing somewhere wrong.

export const SITE_LINKS = {
  signIn: "https://app.aloshealth.com/sign-in",
  /** Booking page for the 20-minute demo with an Alos specialist (Conversa Inicial). */
  specialistDemo: "https://calendar.app.google/fyJbCiWjKwkPQgrR6",
  /** Slack community invite. Switch to "/comunidade" once Phase 3 is live. */
  slackCommunity: "https://join.slack.com/t/alos-health/shared_invite/zt-4an27wbis-JCOJHbUmPJ2SEeq_DUejqA",
  /** Live-session sign-up. Switch to "/livestreams" once Phase 2 is live. */
  liveSessions: "/livestreams",
} as const;

export const isExternal = (href: string) => /^https?:\/\//.test(href);
