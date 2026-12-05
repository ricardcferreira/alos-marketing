"use client";

// components/blog/GuideBrowser.tsx
//
// "Todos os guias": filter chips + grid. State lives in the URL
// (?q=…&uso=…&area=…&autor=…) so a filtered view can be shared, and is
// updated with history.replaceState (no server round trip).
// A chip only appears when at least one article has a value for it.

import { useSearchParams } from "next/navigation";
import FilterChip from "@/components/blog/FilterChip";
import GuideGrid from "@/components/blog/GuideGrid";
import { INTEREST_AREAS, normalize, type BlogArticleMeta } from "@/lib/blog-shared";

type FilterKey = "uso" | "area" | "autor";

const unique = (values: string[]) =>
  Array.from(new Set(values)).sort((a, b) => a.localeCompare(b, "pt-PT"));

function readList(params: { get(name: string): string | null }, key: FilterKey) {
  return (params.get(key) ?? "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

function writeParam(key: string, values: string[] | null) {
  const params = new URLSearchParams(window.location.search);
  if (values && values.length > 0) params.set(key, values.join(","));
  else params.delete(key);
  const qs = params.toString();
  window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
}

export default function GuideBrowser({ articles }: { articles: BlogArticleMeta[] }) {
  const searchParams = useSearchParams();
  const query = normalize(searchParams.get("q") ?? "").trim();
  const selected: Record<FilterKey, string[]> = {
    uso: readList(searchParams, "uso"),
    area: readList(searchParams, "area"),
    autor: readList(searchParams, "autor"),
  };

  const options: Record<FilterKey, string[]> = {
    uso: unique(articles.flatMap((a) => a.useCases)),
    area: INTEREST_AREAS.filter((area) => articles.some((a) => a.interestAreas.includes(area))),
    autor: unique(articles.flatMap((a) => (a.author ? [a.author.name] : []))),
  };

  const filters: { key: FilterKey; label: string }[] = [
    { key: "uso", label: "Caso de Utilização" },
    { key: "area", label: "Área de Interesse" },
    { key: "autor", label: "Autor" },
  ];
  const visibleFilters = filters.filter((f) => options[f.key].length > 0);
  const anyFilterActive = filters.some((f) => selected[f.key].length > 0);

  const terms = query.split(/\s+/).filter(Boolean);
  const filtered = articles.filter((a) => {
    if (selected.uso.length && !a.useCases.some((v) => selected.uso.includes(v))) return false;
    if (selected.area.length && !a.interestAreas.some((v) => selected.area.includes(v))) return false;
    if (selected.autor.length && !(a.author && selected.autor.includes(a.author.name))) return false;
    if (terms.length) {
      const haystack = normalize(
        [a.title, a.description, a.category, ...a.pcnStages, ...a.interestAreas, ...a.useCases, a.author?.name ?? ""].join(" ")
      );
      if (!terms.every((t) => haystack.includes(t))) return false;
    }
    return true;
  });

  return (
    <>
      {visibleFilters.length > 0 && (
        <div className="mt-8">
          <p className="mt-0 text-base text-primary-dark">Filtros</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {visibleFilters.map((f) => (
              <FilterChip
                key={f.key}
                label={f.label}
                options={options[f.key]}
                selected={selected[f.key]}
                onChange={(values) => writeParam(f.key, values)}
              />
            ))}
            {anyFilterActive && (
              <button
                type="button"
                onClick={() => filters.forEach((f) => writeParam(f.key, null))}
                className="text-sm text-primary-dark underline underline-offset-4 hover:text-alos-brown"
              >
                Limpar filtros
              </button>
            )}
          </div>
        </div>
      )}

      <p aria-live="polite" className="sr-only">
        {filtered.length === 1 ? "1 guia encontrado" : `${filtered.length} guias encontrados`}
      </p>

      {filtered.length > 0 ? (
        <GuideGrid articles={filtered} />
      ) : (
        <div className="mt-10 rounded-2xl border border-border bg-cream px-6 py-16 text-center">
          <p className="mt-0 text-base text-primary-dark">Nenhum guia encontrado.</p>
          <p className="mt-2 text-sm text-primary-dark/70">
            Experimente outros termos de pesquisa ou limpe os filtros.
          </p>
        </div>
      )}
    </>
  );
}
