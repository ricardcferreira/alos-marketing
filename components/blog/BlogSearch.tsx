"use client";

// components/blog/BlogSearch.tsx
//
// One search field for the whole Biblioteca. The URL (?q=) is the single
// source of truth: on /blog each keystroke updates the URL in place with
// history.replaceState (no server round trip; useSearchParams picks it up),
// and the guide grid filters itself. On article pages, pressing Enter goes
// to /blog?q=….

import { type ComponentProps } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { BLOG_HUB_PATH } from "@/lib/blog-shared";

const PLACEHOLDER = "Pesquisar guias, artigos ou etapas do PCN…";

export function BlogSearchField(props: ComponentProps<"input">) {
  return (
    <div className="relative">
      <label htmlFor="blog-search" className="sr-only">
        Pesquisar na Biblioteca
      </label>
      <input
        id="blog-search"
        name="q"
        type="search"
        autoComplete="off"
        placeholder={PLACEHOLDER}
        className="h-9 w-full rounded-xl bg-white pl-6 pr-4 text-sm text-primary-dark placeholder:text-primary-dark/50 focus:border-primary-dark focus:outline-none"
        {...props}
      />
    </div>
  );
}

export default function BlogSearch() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const onHub = pathname === BLOG_HUB_PATH;

  function hubUrl(query: string) {
    const params = new URLSearchParams(onHub ? window.location.search : "");
    if (query.trim()) params.set("q", query);
    else params.delete("q");
    const qs = params.toString();
    return qs ? `${BLOG_HUB_PATH}?${qs}` : BLOG_HUB_PATH;
  }

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (onHub) {
          document.getElementById("guias")?.scrollIntoView({ behavior: "smooth" });
        } else {
          const query = new FormData(e.currentTarget).get("q")?.toString() ?? "";
          router.push(hubUrl(query));
        }
      }}
    >
      <BlogSearchField
        defaultValue={searchParams.get("q") ?? ""}
        onChange={(e) => {
          if (onHub) window.history.replaceState(null, "", hubUrl(e.target.value));
        }}
      />
    </form>
  );
}
