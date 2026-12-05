"use client";

// components/blog/BlogToc.tsx
//
// Sticky "Índice" for wide screens. Highlights the section currently in
// view. On small screens the article page shows a collapsible list instead.

import { useEffect, useState } from "react";
import type { TocItem } from "@/lib/blog-shared";

export default function BlogToc({ items }: { items: TocItem[] }) {
  const [activeId, setActiveId] = useState<string | null>(items[0]?.id ?? null);

  useEffect(() => {
    const targets = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (targets.length === 0) return;

    // A section counts as "current" once its tag passes the top 30% of the screen.
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "0px 0px -70% 0px" }
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav aria-labelledby="indice-title">
      <h2 id="indice-title" className="font-serif text-3xl tracking-tight text-primary-dark">
        Índice
      </h2>
      <ol className="mt-6 space-y-3">
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={active ? "location" : undefined}
                className={`block text-sm leading-snug transition-colors hover:text-primary-dark ${
                  active ? "font-medium text-primary-dark" : "text-primary-dark/65"
                }`}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
