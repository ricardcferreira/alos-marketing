// lib/blog.ts
//
// Reads Biblioteca articles from content/blog/alosbooks/*.md (Markdown +
// front matter, same approach as lib/guides.ts). Server-only: pages call
// these functions at build time and pass plain data to client components.
//
// Front matter is validated here so a wrong value (a typo in a category, a
// date in the wrong format, "Rastreio" as a PCN stage) fails the build with
// a clear message instead of shipping a broken page.

import fs from "fs";
import path from "path";
import { cache } from "react";
import matter from "gray-matter";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import authorsData from "@/content/blog/authors.json";
import {
  CATEGORIES,
  INTEREST_AREAS,
  PCN_STAGES,
  normalize,
  type BlogVideo,
  type BlogArticle,
  type BlogArticleMeta,
  type BlogAuthor,
  type FaqItem,
  type TocItem,
} from "@/lib/blog-shared";

const ARTICLES_DIR = path.join(process.cwd(), "content/blog/alosbooks");
const WORDS_PER_MINUTE = 200;

// Drafts show in local dev, and on any Amplify branch with the environment
// variable BLOG_SHOW_DRAFTS=true (set it on staging only).
const SHOW_DRAFTS =
  process.env.NODE_ENV !== "production" || process.env.BLOG_SHOW_DRAFTS === "true";

const authors = authorsData as Record<string, Omit<BlogAuthor, "slug">>;

interface ParsedArticle {
  meta: BlogArticleMeta;
  content: string;
  faq: FaqItem[];
}

function fail(file: string, message: string): never {
  throw new Error(`[blog] ${file}: ${message}`);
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

function toIsoDate(value: unknown, file: string, key: string): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  // gray-matter turns unquoted YAML dates (2026-11-25) into Date objects.
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  fail(file, `"${key}" must be a date written as YYYY-MM-DD (got "${String(value)}").`);
}

function toList(value: unknown): string[] {
  if (value === undefined || value === null) return [];
  return (Array.isArray(value) ? value : [value]).map((v) => String(v).trim()).filter(Boolean);
}

function checkAllowed(values: string[], allowed: readonly string[], file: string, key: string) {
  const invalid = values.filter((v) => !allowed.includes(v));
  if (invalid.length > 0) {
    fail(file, `invalid value(s) in "${key}": ${invalid.join(", ")}. Allowed: ${allowed.join(", ")}.`);
  }
}

function readingTime(content: string, override: unknown): string {
  const minutes =
    typeof override === "number" && override > 0
      ? Math.round(override)
      : Math.max(
          1,
          Math.round(
            content.replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length / WORDS_PER_MINUTE
          )
        );
  return `${minutes} min de leitura`;
}

/** download: { label: "Download PDF", href: "/estudos/…pdf" or "https://…" } */
function parseDownload(
  value: unknown,
  file: string,
  title: string,
  description: string
): BlogArticleMeta["download"] {
  if (value === undefined || value === null) return undefined;
  const v = value as Record<string, unknown>;
  const href = optionalString(v.href);
  if (!href || !(href.startsWith("/") || href.startsWith("https://"))) {
    fail(file, `"download.href" must be a path in /public (starting with "/") or an https:// link.`);
  }
  return {
    label: optionalString(v.label) ?? "Download PDF",
    href,
    gated: v.gated === true,
    studyName: optionalString(v.studyName) ?? title,
    gateTitle: optionalString(v.gateTitle) ?? description,
  };
}

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const ISO_DURATION = /^PT(?:\d+H)?(?:\d+M)?(?:\d+S)?$/;

/** Accepts a bare ID or any youtube.com / youtu.be link, returns the ID. */
function youtubeIdFrom(value: string): string | undefined {
  const trimmed = value.trim();
  if (YOUTUBE_ID.test(trimmed)) return trimmed;
  const match = /(?:youtu\.be\/|embed\/|shorts\/|[?&]v=)([A-Za-z0-9_-]{11})/.exec(trimmed);
  return match?.[1];
}

function parseVideo(value: unknown, file: string): BlogVideo | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "object") fail(file, `"video" must be a block with "youtubeId".`);
  const v = value as Record<string, unknown>;

  const youtubeId = typeof v.youtubeId === "string" ? youtubeIdFrom(v.youtubeId) : undefined;
  if (!youtubeId) fail(file, `"video.youtubeId" must be a YouTube ID or link.`);

  const duration = optionalString(v.duration);
  if (duration && !ISO_DURATION.test(duration)) fail(file, `"video.duration" must look like "PT2M10S".`);

  const aspectRatio = optionalString(v.aspectRatio);
  if (aspectRatio && !/^\d+\s*\/\s*\d+$/.test(aspectRatio)) {
    fail(file, `"video.aspectRatio" must look like "1920/1252".`);
  }

  return {
    youtubeId,
    duration,
    uploadDate: toIsoDate(v.uploadDate, file, "video.uploadDate"),
    aspectRatio,
  };
}

/** faq: a list of { question, answer }. An empty answer is allowed while drafting. */
function parseFaq(value: unknown, file: string): FaqItem[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) fail(file, `"faq" must be a list of { question, answer }.`);
  return value.map((entry, i) => {
    const e = (entry ?? {}) as Record<string, unknown>;
    const question = optionalString(e.question);
    if (!question) fail(file, `"faq" item ${i + 1} needs a "question".`);
    return { question, answer: typeof e.answer === "string" ? e.answer.trim() : "" };
  });
}

function parseArticle(file: string): ParsedArticle {
  const raw = fs.readFileSync(path.join(ARTICLES_DIR, file), "utf8");
  const { data, content } = matter(raw);
  const slug = file.replace(/\.md$/, "");

  const category = requireString(data, "category", file);
  checkAllowed([category], CATEGORIES, file, "category");

  const pcnStages = toList(data.pcnStages);
  checkAllowed(pcnStages, PCN_STAGES, file, "pcnStages");

  const interestAreas = toList(data.interestAreas);
  checkAllowed(interestAreas, INTEREST_AREAS, file, "interestAreas");

  const authorSlug = optionalString(data.author);
  let author: BlogAuthor | null = null;
  if (authorSlug) {
    const found = authors[authorSlug];
    if (!found) {
      fail(file, `unknown author "${authorSlug}". Add it to content/blog/authors.json.`);
    }
    author = { slug: authorSlug, ...found };
  }

  const date = toIsoDate(data.date, file, "date");
  if (!date) fail(file, `"date" is required (YYYY-MM-DD).`);

  return {
    content,
    faq: parseFaq(data.faq, file),
    meta: {
      slug,
      title: requireString(data, "title", file),
      description: requireString(data, "description", file),
      category,
      pcnStages,
      interestAreas,
      useCases: toList(data.useCases),
      author,
      date,
      updated: toIsoDate(data.updated, file, "updated"),
      readTime: readingTime(content, data.readTime),
      image: optionalString(data.image),
      imageAlt: optionalString(data.imageAlt),
      imageFit: data.imageFit === "contain" ? "contain" : "cover",
      heroImage: optionalString(data.heroImage),
      download: parseDownload(data.download, file, String(data.title ?? ""), String(data.description ?? "")),
      video: parseVideo(data.video, file),
      ogImage: optionalString(data.ogImage),
      next: optionalString(data.next),
      order: typeof data.order === "number" ? data.order : 0,
      draft: data.draft === true,
    },
  };
}

function readAll(): ParsedArticle[] {
  if (!fs.existsSync(ARTICLES_DIR)) return [];
  return fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".md"))
    .map(parseArticle)
    .filter((a) => SHOW_DRAFTS || !a.meta.draft)
    .sort((a, b) => b.meta.date.localeCompare(a.meta.date) || a.meta.order - b.meta.order);
}

/** All visible articles, newest first. */
export function getAllArticles(): BlogArticleMeta[] {
  return readAll().map((a) => a.meta);
}

/** Slugs for generateStaticParams on the article route. */
export function getArticleSlugs(): string[] {
  return readAll().map((a) => a.meta.slug);
}

// ---------------------------------------------------------------------------
// Article body
//
// The body is plain Markdown plus a few HTML blocks with class names
// (documented in content/blog/README.md). After converting to an HTML tree,
// one pass over it:
//   - numbers each <p class="section-tag"> ("1. …"), gives it an id and
//     collects it for the Índice. Articles without section tags fall back
//     to their H2 headings.
//   - collects <details> inside <div class="faq"> for FAQ structured data.
// ---------------------------------------------------------------------------

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

function textOf(node: HastNode): string {
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(textOf).join("");
}

function hasClass(node: HastNode, className: string): boolean {
  const value = node.properties?.className;
  if (Array.isArray(value)) return value.includes(className);
  return typeof value === "string" && value.split(/\s+/).includes(className);
}

function slugify(text: string): string {
  return normalize(text).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function enhanceTree(tree: HastNode): { toc: TocItem[]; faq: FaqItem[] } {
  const sections: TocItem[] = [];
  const headings: TocItem[] = [];
  const faq: FaqItem[] = [];
  const usedIds = new Set<string>();

  const visit = (node: HastNode, inFaq: boolean) => {
    if (node.type !== "element") {
      node.children?.forEach((child) => visit(child, inFaq));
      return;
    }

    if (hasClass(node, "section-tag")) {
      const n = sections.length + 1;
      const label = textOf(node).replace(/\s+/g, " ").trim();
      let id = slugify(label) || `seccao-${n}`;
      while (usedIds.has(id)) id = `${id}-${n}`;
      usedIds.add(id);
      node.properties = { ...node.properties, id };
      node.children = [{ type: "text", value: `${n}. ` }, ...(node.children ?? [])];
      sections.push({ id, label: `${n}. ${label}` });
      return;
    }

    if (node.tagName === "h2" && typeof node.properties?.id === "string") {
      headings.push({ id: node.properties.id, label: textOf(node).replace(/\s+/g, " ").trim() });
    }

    if (inFaq && node.tagName === "details") {
      const summary = node.children?.find((c) => c.tagName === "summary");
      if (summary) {
        const question = textOf(summary).replace(/\s+/g, " ").trim();
        const answer = (node.children ?? [])
          .filter((c) => c !== summary)
          .map(textOf)
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();
        if (question && answer) faq.push({ question, answer });
      }
    }

    const childrenInFaq = inFaq || hasClass(node, "faq");
    node.children?.forEach((child) => visit(child, childrenInFaq));
  };

  visit(tree, false);
  return { toc: sections.length > 0 ? sections : headings, faq };
}

async function renderBody(content: string) {
  const processor = unified()
    .use(remarkParse)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw)
    .use(rehypeSlug);
  const tree = await processor.run(processor.parse(content));
  const { toc, faq } = enhanceTree(tree as unknown as HastNode);
  const html = unified().use(rehypeStringify).stringify(tree);
  return { html, toc, faq };
}

/** One article with its rendered body, or undefined (unknown slug, or a draft in production). */
export const getArticle = cache(async (slug: string): Promise<BlogArticle | undefined> => {
  if (!/^[a-z0-9-]+$/.test(slug)) return undefined;
  const file = `${slug}.md`;
  if (!fs.existsSync(path.join(ARTICLES_DIR, file))) return undefined;

  const { meta, content, faq: frontMatterFaq } = parseArticle(file);
  if (meta.draft && !SHOW_DRAFTS) return undefined;

  const { html, toc, faq: bodyFaq } = await renderBody(content);
  // The front-matter list is the current format; a <div class="faq"> in the
  // body still works for older articles.
  const faq = frontMatterFaq.length > 0 ? frontMatterFaq : bodyFaq;
  const others = getAllArticles().filter((a) => a.slug !== slug);
  const nextArticle = others.find((a) => a.slug === meta.next) ?? others[0] ?? null;

  return { ...meta, html, toc, faq, nextArticle };
});
