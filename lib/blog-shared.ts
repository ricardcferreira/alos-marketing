// lib/blog-shared.ts
//
// Types, taxonomies and helpers for the Biblioteca (/blog) that are safe to
// import from client components: no filesystem access here. Anything that
// reads content/ lives in lib/blog.ts.

export const BLOG_HUB_PATH = "/biblioteca";
export const ARTICLES_BASE_PATH = "/biblioteca/alosbooks";
export const SITE_URL = "https://www.aloshealth.com";

export const articleUrl = (slug: string) => `${ARTICLES_BASE_PATH}/${slug}`;

// The Nutrition Care Process has 4 stages. Rastreio (screening) is not one of
// them, so lib/blog.ts rejects it in front matter.
export const PCN_STAGES = [
  "Avaliação",
  "Diagnóstico",
  "Intervenção",
  "Monitorização",
] as const;

// Same specialties as the homepage.
export const INTEREST_AREAS = [
  "Internamento",
  "Gastroenterologia",
  "Pediatria",
  "Nefrologia",
  "Oncologia",
  "Síndrome Metabólica",
  "Desporto",
] as const;

export const CATEGORIES = ["Fluxo de Trabalho", "Explorar", "Diretório", "Investigação"] as const;

export interface BlogAuthor {
  slug: string;
  name: string;
  role?: string;
  avatar?: string;
}

export interface BlogArticleMeta {
  slug: string;
  title: string;
  description: string;
  category: string;
  pcnStages: string[];
  interestAreas: string[];
  useCases: string[];
  author: BlogAuthor | null;
  /** ISO date, YYYY-MM-DD */
  date: string;
  /** ISO date, YYYY-MM-DD */
  updated?: string;
  readTime: string;
  image?: string;
  imageAlt?: string;
  imageFit: "cover" | "contain";
  /** Large image in the article header; falls back to `image`. */
  heroImage?: string;
  /** Optional button under the author, e.g. the study PDF. */
  download?: {
    label: string;
    href: string;
    /** true: ask for name and email (saved to Notion and HubSpot) before showing the file. */
    gated: boolean;
    /** Name saved with the lead ("Estudo" in Notion); defaults to the article title. */
    studyName: string;
    /** Large text on the left of the form; defaults to the article description. */
    gateTitle: string;
  };
  video?: BlogVideo;
  /** Share image (1200×627); falls back to heroImage, then image. */
  ogImage?: string;
  next?: string;
  order: number;
  draft: boolean;
}

export interface TocItem {
  id: string;
  label: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface BlogVideo {
  /** 11-character YouTube ID, e.g. "f6P_vffnPPM". */
  youtubeId: string;
  /** ISO 8601 duration, e.g. "PT2M10S". Optional, used for Google. */
  duration?: string;
  /** YYYY-MM-DD. Defaults to the article date. */
  uploadDate?: string;
  /** Width/height of the video, e.g. "1920/1252". Defaults to 16/9. */
  aspectRatio?: string;
}

export interface BlogArticle extends BlogArticleMeta {
  html: string;
  toc: TocItem[];
  /** From the front matter "faq" list; shown full-width below the article. */
  faq: FaqItem[];
  /** A video shown in the hero in place of the image (video guides). */
  video?: BlogVideo;
  nextArticle: BlogArticleMeta | null;
}

/** Lower-case and strip accents, so "avaliacao" finds "Avaliação". */
export function normalize(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

const dateFormatter = new Intl.DateTimeFormat("pt-PT", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** Formats an ISO date (YYYY-MM-DD) for display in European Portuguese. */
export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(`${iso}T00:00:00Z`));
}
