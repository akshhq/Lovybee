"use client";

import { RotateIcon as RotateCcw, SearchIcon as Search, SlidersIcon as SlidersHorizontal } from "@/components/BrandIcons";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { orderedCategories } from "@/config/categories";
import {
  countByCategory,
  countBySubcategory,
  filterProducts,
  getActiveSubcategories,
  getVisibleProducts,
} from "@/lib/catalog";
import type { PrimaryCategorySlug, SortOption, SubcategorySlug } from "@/types/catalog";
import { ProductGrid } from "./ProductGrid";

interface CatalogExplorerProps {
  lockedCategory?: PrimaryCategorySlug;
}

export function CatalogExplorer({ lockedCategory }: CatalogExplorerProps) {
  const searchParams = useSearchParams();
  const paramsKey = searchParams.toString();

  const initialQuery = searchParams.get("q") ?? "";
  const paramCat = searchParams.get("category") as PrimaryCategorySlug | null;
  const initialCategory: PrimaryCategorySlug | "all" = lockedCategory
    ? lockedCategory
    : paramCat === "3d-creations" || paramCat === "beauty-lifestyle"
      ? paramCat
      : "all";
  const initialSubcategory = (searchParams.get("subcategory") as SubcategorySlug | null) ?? "all";

  return (
    <CatalogExplorerInner
      key={`${lockedCategory ?? "all"}-${paramsKey}`}
      lockedCategory={lockedCategory}
      initialQuery={initialQuery}
      initialCategory={initialCategory}
      initialSubcategory={initialSubcategory}
    />
  );
}

interface InnerProps {
  lockedCategory?: PrimaryCategorySlug;
  initialQuery: string;
  initialCategory: PrimaryCategorySlug | "all";
  initialSubcategory: SubcategorySlug | "all";
}

function FilterButton({
  active,
  onClick,
  children,
  count,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  count: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex min-h-10 w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2 text-left text-[0.92rem] transition-all duration-300 ease-[var(--ease-agency)] cursor-pointer ${
        active
          ? "bg-ink text-paper font-medium shadow-sm"
          : "text-ink-soft hover:bg-ink/[0.05] hover:text-ink"
      }`}
    >
      <span className="truncate">{children}</span>
      <span
        className={`label text-[0.7rem] ${
          active ? "text-paper/80" : "text-ink-soft"
        }`}
      >
        {count}
      </span>
    </button>
  );
}

function CatalogExplorerInner({
  lockedCategory,
  initialQuery,
  initialCategory,
  initialSubcategory,
}: InnerProps) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<PrimaryCategorySlug | "all">(initialCategory);
  const [subcategory, setSubcategory] = useState<SubcategorySlug | "all">(initialSubcategory);
  const [sort, setSort] = useState<SortOption>("featured");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const effectiveCategory = lockedCategory ?? category;

  const availableSubcategories = useMemo(
    () => getActiveSubcategories(effectiveCategory),
    [effectiveCategory]
  );

  const validSubcategory = availableSubcategories.some((s) => s.slug === subcategory)
    ? subcategory
    : "all";

  const results = useMemo(
    () =>
      filterProducts({
        query,
        category: effectiveCategory,
        subcategory: validSubcategory,
        sort,
      }),
    [effectiveCategory, query, sort, validSubcategory]
  );

  const hasActiveFilters =
    Boolean(query.trim()) ||
    (!lockedCategory && effectiveCategory !== "all") ||
    validSubcategory !== "all" ||
    sort !== "featured";

  const clearFilters = () => {
    setQuery("");
    if (!lockedCategory) setCategory("all");
    setSubcategory("all");
    setSort("featured");
  };

  const totalInScope = lockedCategory
    ? countByCategory(lockedCategory)
    : getVisibleProducts().length;

  return (
    <div className="grid gap-4 lg:grid-cols-12 lg:gap-10">
      <aside className="min-w-0 lg:col-span-3">
        <div className="lg:sticky lg:top-24">
          <div className="bezel-outer-sm">
            <div className="bezel-inner-sm p-3 sm:p-5 space-y-3 sm:space-y-6 bg-[#FAF7F2]">
              <div className="flex items-end gap-2.5">
                <div className="min-w-0 flex-1">
                  <label htmlFor="catalog-search" className="label block mb-2 text-ink-soft">
                    Search
                  </label>
                  <div className="relative">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
                      strokeWidth={1.35}
                      aria-hidden="true"
                    />
                    <input
                      id="catalog-search"
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="lamp, PS5, patches…"
                      className="field pl-10"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFiltersOpen((open) => !open)}
                  aria-expanded={filtersOpen}
                  aria-controls="catalog-filters"
                  className="inline-flex h-[46px] shrink-0 items-center gap-2 rounded-2xl bg-white px-4 text-xs font-medium uppercase tracking-wider text-ink ring-1 ring-ink/10 lg:hidden"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.35} aria-hidden="true" />
                  <span>{filtersOpen ? "Hide" : "Filter"}</span>
                </button>
              </div>

              {!lockedCategory && (
                <div
                  className="flex flex-wrap gap-2 lg:hidden"
                  role="group"
                  aria-label="Quick shelf filter"
                >
                  <button
                    type="button"
                    aria-pressed={effectiveCategory === "all"}
                    onClick={() => {
                      setCategory("all");
                      setSubcategory("all");
                    }}
                    className={`rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
                      effectiveCategory === "all"
                        ? "bg-ink text-paper"
                        : "bg-white text-ink ring-1 ring-ink/10"
                    }`}
                  >
                    All ({getVisibleProducts().length})
                  </button>
                  {orderedCategories.map((cat) => (
                    <button
                      key={cat.slug}
                      type="button"
                      aria-pressed={effectiveCategory === cat.slug}
                      onClick={() => {
                        setCategory(cat.slug);
                        setSubcategory("all");
                      }}
                      className={`rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
                        effectiveCategory === cat.slug
                          ? "bg-ink text-paper"
                          : "bg-white text-ink ring-1 ring-ink/10"
                      }`}
                    >
                      {cat.name} ({countByCategory(cat.slug)})
                    </button>
                  ))}
                </div>
              )}

              <div
                id="catalog-filters"
                className={`${filtersOpen ? "block" : "hidden"} space-y-6 lg:block`}
              >
                {!lockedCategory && (
                  <div>
                    <p className="label mb-2 text-ink-soft">Shelf</p>
                    <div className="space-y-1">
                      <FilterButton
                        active={effectiveCategory === "all"}
                        count={getVisibleProducts().length}
                        onClick={() => {
                          setCategory("all");
                          setSubcategory("all");
                        }}
                      >
                        Everything
                      </FilterButton>
                      {orderedCategories.map((cat) => (
                        <FilterButton
                          key={cat.slug}
                          active={effectiveCategory === cat.slug}
                          count={countByCategory(cat.slug)}
                          onClick={() => {
                            setCategory(cat.slug);
                            setSubcategory("all");
                          }}
                        >
                          {cat.name}
                        </FilterButton>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <p className="label mb-2 text-ink-soft">Type</p>
                  <div className="space-y-1">
                    <FilterButton
                      active={validSubcategory === "all"}
                      count={totalInScope}
                      onClick={() => setSubcategory("all")}
                    >
                      All types
                    </FilterButton>
                    {availableSubcategories.map((sub) => (
                      <FilterButton
                        key={sub.slug}
                        active={validSubcategory === sub.slug}
                        count={countBySubcategory(sub.slug)}
                        onClick={() => setSubcategory(sub.slug)}
                      >
                        {sub.name}
                      </FilterButton>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="catalog-sort" className="label mb-2 block text-ink-soft">
                    Sort
                  </label>
                  <select
                    id="catalog-sort"
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortOption)}
                    className="field cursor-pointer"
                  >
                    <option value="featured">Featured</option>
                    <option value="newest">Newest</option>
                    <option value="name-asc">Name A–Z</option>
                    <option value="name-desc">Name Z–A</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      <div className="min-w-0 lg:col-span-9">
        <div className="mb-4 flex items-center justify-between gap-4 rounded-2xl bg-paper-deep/75 px-5 py-3.5 ring-1 ring-ink/[0.06]">
          <p aria-live="polite" className="label text-ink">
            {results.length} {results.length === 1 ? "piece" : "pieces"}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-medium text-ink ring-1 ring-ink/10 transition-colors hover:bg-ink hover:text-paper cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.35} aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {results.length > 0 ? (
          <ProductGrid products={results} columns="3" />
        ) : (
          <div className="bezel-outer">
            <div className="bezel-inner p-8 sm:p-12 bg-paper-deep">
              <h2 className="font-display text-3xl text-ink">Nothing matches that search.</h2>
              <p className="mt-3 max-w-md leading-relaxed text-ink-soft">
                Try a simpler term like lamp, PS5, patches or keychain, or reset the active filters.
              </p>
              <button type="button" onClick={clearFilters} className="btn group mt-7">
                <span>Reset filters</span>
                <span className="btn-disc" aria-hidden="true">
                  <RotateCcw className="h-4 w-4" strokeWidth={1.35} />
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
