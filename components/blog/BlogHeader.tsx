// components/blog/BlogHeader.tsx
//
// Biblioteca header: "Alos (Biblioteca)" wordmark, search, Iniciar Sessão.
// Server component; only the search field is interactive.

import { Suspense } from "react";
import Link from "next/link";
import BlogSearch, { BlogSearchField } from "@/components/blog/BlogSearch";
import { alosButton } from "@/components/ui/alos-button";
import { BLOG_HUB_PATH } from "@/lib/blog-shared";
import { SITE_LINKS } from "@/lib/site-links";

export default function BlogHeader() {
  return (
    <header className="w-full">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-4 px-6 py-6 md:flex-nowrap">
        <Link
          href={BLOG_HUB_PATH}
          className="shrink-0 font-serif text-2xl tracking-tight text-primary-dark md:text-3xl"
        >
          <img 
            src="/logos/alos-biblioteca-logo.svg" 
            alt="Alos Health Logo" 
            className="w-auto h-[18px] md:h-[20px] object-contain shrink-0" 
          />
        </Link>

        <div className="order-last w-full md:order-none md:flex-1">
          {/* useSearchParams needs a Suspense boundary on statically rendered pages. */}
          <Suspense fallback={<BlogSearchField />}>
            <BlogSearch />
          </Suspense>
        </div>

        <a href={SITE_LINKS.signIn} className={`ml-auto md:ml-0 ${alosButton({ variant: "outline" })}`}>
          Iniciar Sessão
        </a>
      </div>
    </header>
  );
}
