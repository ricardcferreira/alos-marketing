// lib/livestreams.ts
//
// Reads sessions from content/livestreams/*.md (front matter only; the body
// is not used). Validates every field at build time, so a wrong date, link or
// image path stops the build with a message naming the file. Server-only.

import fs from "fs";
import path from "path";
import matter from "gray-matter";
import authorsData from "@/content/blog/authors.json";
import { LISBON_TZ, type LiveSession, type SessionSpeaker } from "@/lib/livestreams-shared";

const SESSIONS_DIR = path.join(process.cwd(), "content/livestreams");
const PUBLIC_DIR = path.join(process.cwd(), "public");

// Change once the session length is agreed (30 or 45). A session can
// override it with durationMinutes.
const DEFAULT_DURATION_MINUTES = 30;

const SHOW_DRAFTS =
  process.env.NODE_ENV !== "production" || process.env.BLOG_SHOW_DRAFTS === "true";

// authors.json entries: "avatar" is the profile photo (articles, author rows);
// "preview" is the optional default image for session thumbnails.
interface AuthorEntry {
  name: string;
  avatar?: string;
  preview?: string;
}
const authors = authorsData as Record<string, AuthorEntry>;

const LUMA_URL = /^https:\/\/(www\.)?(luma\.com|lu\.ma)\//;
const YOUTUBE_URL = /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//;

function fail(file: string, message: string): never {
  throw new Error(`[livestreams] ${file}: ${message}`);
}

function requireString(data: Record<string, unknown>, key: string, file: string): string {
  const value = data[key];
  if (typeof value !== "string" || value.trim() === "") {
    fail(file, `"${key}" is required and must be text.`);
  }
  return value.trim();
}

function optionalString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;
}

/** Checks that a path like "/livestreams/sessao-1.png" exists in /public. */
function checkPublicFile(src: string, file: string, source: string): string {
  if (!src.startsWith("/")) fail(file, `${source} must start with "/" (a file in /public), got "${src}".`);
  if (!fs.existsSync(path.join(PUBLIC_DIR, src))) fail(file, `${source} "${src}" was not found in /public.`);
  return src;
}

/** Offset of Lisbon from UTC at a given instant, in ms (0 in winter, +1h in summer). */
function lisbonOffsetMs(instant: number): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: LISBON_TZ,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(instant));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return asUtc - instant;
}

/** "2027-01-07T20:00" (Lisbon wall-clock time) → UTC timestamp in ms. */
function lisbonToUtc(local: string, file: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(local);
  if (!m) fail(file, `"start" must be written as YYYY-MM-DDTHH:MM in Lisbon time (got "${local}").`);
  const wallClock = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  const first = wallClock - lisbonOffsetMs(wallClock);
  return wallClock - lisbonOffsetMs(first);
}

function parseSession(file: string): LiveSession {
  const { data } = matter(fs.readFileSync(path.join(SESSIONS_DIR, file), "utf8"));

  // gray-matter may turn an unquoted date-time into a Date; ask for quotes instead.
  if (data.start instanceof Date) fail(file, `put "start" in quotes, e.g. start: "2027-01-07T20:00".`);
  const startMs = lisbonToUtc(requireString(data, "start", file), file);

  const duration = data.durationMinutes ?? DEFAULT_DURATION_MINUTES;
  if (typeof duration !== "number" || duration <= 0) fail(file, `"durationMinutes" must be a positive number.`);

  const lumaUrl = requireString(data, "lumaUrl", file);
  if (!LUMA_URL.test(lumaUrl)) fail(file, `"lumaUrl" must be a luma.com or lu.ma link (got "${lumaUrl}").`);

  const youtubeUrl = optionalString(data.youtubeUrl);
  if (youtubeUrl && !YOUTUBE_URL.test(youtubeUrl)) {
    fail(file, `"youtubeUrl" must be a youtube.com or youtu.be link (got "${youtubeUrl}").`);
  }

  const speakerSlug = optionalString(data.speaker);
  let speaker: SessionSpeaker | null = null;
  let speakerEntry: AuthorEntry | undefined;
  if (speakerSlug) {
    speakerEntry = authors[speakerSlug];
    if (!speakerEntry) fail(file, `unknown speaker "${speakerSlug}". Add it to content/blog/authors.json.`);
    speaker = { slug: speakerSlug, name: speakerEntry.name, avatar: speakerEntry.avatar };
  }

  // Thumbnail image, first match wins:
  //   1. "image" in this session's front matter
  //   2. the speaker's "preview" in authors.json
  //   3. the speaker's profile photo ("avatar")
  const sessionImage = optionalString(data.image);
  let image: string | undefined;
  if (sessionImage) image = checkPublicFile(sessionImage, file, `"image"`);
  else if (speakerEntry?.preview) image = checkPublicFile(speakerEntry.preview, file, `"preview" of "${speakerSlug}"`);
  else image = speakerEntry?.avatar;
  // 16:9 cover for the featured card in the hero (optional). Without it the
  // hero falls back to the drawn thumbnail.
  const coverSrc = optionalString(data.cover);
  const cover = coverSrc ? checkPublicFile(coverSrc, file, `"cover"`) : undefined;

  if (data.tone !== undefined && data.tone !== "blue" && data.tone !== "green") {
    fail(file, `"tone" must be "blue" or "green".`);
  }

  const title = requireString(data, "title", file);
  const titleEmphasis = optionalString(data.titleEmphasis);
  if (titleEmphasis && !title.startsWith(titleEmphasis)) {
    fail(file, `"titleEmphasis" must be the opening words of the title.`);
  }

  return {
    slug: file.replace(/\.md$/, ""),
    title,
    titleEmphasis,
    description: requireString(data, "description", file),
    startIso: new Date(startMs).toISOString(),
    endIso: new Date(startMs + duration * 60_000).toISOString(),
    speaker,
    image,
    cover,
    tone: data.tone === "green" ? "green" : "blue",
    lumaUrl,
    youtubeUrl,
    draft: data.draft === true,
  };
}

/** All visible sessions, in no particular order (the page sorts by current time). */
export function getAllSessions(): LiveSession[] {
  if (!fs.existsSync(SESSIONS_DIR)) return [];
  return fs
    .readdirSync(SESSIONS_DIR)
    .filter((f) => f.endsWith(".md") && f !== "README.md")
    .map(parseSession)
    .filter((s) => SHOW_DRAFTS || !s.draft);
}
