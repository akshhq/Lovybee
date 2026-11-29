"use client";

import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { orderedCategories } from "@/config/categories";
import { filterProducts, getActiveSubcategories } from "@/lib/catalog";
import type { PrimaryCategorySlug, SortOption, SubcategorySlug } from "@/types/catalog";
import { ProductGrid } from "./ProductGrid";

interface CatalogExplorerProps {
  lockedCategory?: PrimaryCategorySlug;
  tone?: "editorial" | "beauty" | "3d";
}

export function CatalogExplorer({
  lockedCategory,
  tone = "editorial",
}: CatalogExplorerProps) {
  const searchParams = useSearchParams();
  const paramsKey = searchParams.toString();

  const initialQuery = searchParams.get("q") ?? "";
  const paramCat = searchParams.get("category") as PrimaryCategorySlug | null;
  const initialCategory: PrimaryCategorySlug | "all" = lockedCategory
    ? lockedCategory
    : paramCat === "3d-creations" || paramCat === "beauty-lifestyle"
      ? paramCat
      : "all";
  const initialSubcategory =
    (searchParams.get("subcategory") as SubcategorySlug | null) ?? "all";

  return (
    <CatalogExplorerInner
      key={`${lockedCategory ?? "all"}-${paramsKey}`}
      lockedCategory={lockedCategory}
      tone={tone}
      initialQuery={initialQuery}
      initialCategory={initialCategory}
      initialSubcategory={initialSubcategory}
    />
  );
}

interface CatalogExplorerInnerProps {
  lockedCategory?: PrimaryCategorySlug;
  tone: "editorial" | "beauty" | "3d";
  initialQuery: string;
  initialCategory: PrimaryCategorySlug | "all";
  initialSubcategory: SubcategorySlug | "all";
}

function CatalogExplorerInner({
  lockedCategory,
  tone,
  initialQuery,
  initialCategory,
  initialSubcategory,
}: CatalogExplorerInnerProps) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState<PrimaryCategorySlug | "all">(initialCategory);
  const [subcategory, setSubcategory] = useState<SubcategorySlug | "all">(initialSubcategory);
  const [sort, setSort] = useState<SortOption>("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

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

  return (
    <div className="space-y-8">
      {/* Storefront Controls Row: Underlined Collection Tabs + Quiet Search + Sort */}
      <div className="border-b border-[var(--rule)] pb-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {!lockedCategory ? (
            <div
              className="flex items-center gap-4 sm:gap-6 overflow-x-auto whitespace-nowrap"
              role="tablist"
              aria-label="Filter by collection"
            >
              <button
                type="button"
                role="tab"
                aria-selected={effectiveCategory === "all"}
                onClick={() => {
                  setCategory("all");
                  setSubcategory("all");
                }}
                className={`shrink-0 pb-2 text-[13px] sm:text-base font-medium border-b-2 transition-colors cursor-pointer ${
                  effectiveCategory === "all"
                    ? "border-[var(--accent)] text-[var(--ink)] font-semibold"
                    : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                All Collections
              </button>
              {orderedCategories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  role="tab"
                  aria-selected={effectiveCategory === cat.slug}
                  onClick={() => {
                    setCategory(cat.slug);
                    setSubcategory("all");
                  }}
                  className={`shrink-0 pb-2 text-[13px] sm:text-base font-medium border-b-2 transition-colors cursor-pointer ${
                    effectiveCategory === cat.slug
                      ? "border-[var(--accent)] text-[var(--ink)] font-semibold"
                      : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--ink-muted)]">
              <span className="font-semibold text-[var(--ink)] tabular-nums">{results.length}</span>{" "}
              {results.length === 1 ? "item" : "items"}
            </p>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full lg:w-auto">
            <div className="relative w-full sm:w-64">
              <Search
                className="w-4 h-4 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="w-full pl-9 pr-8 py-2 bg-[var(--bg-surface)] text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70 border border-[var(--rule)] focus:border-[var(--accent)] focus:outline-none transition-colors"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search query"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between sm:justify-start gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
                aria-expanded={mobileFiltersOpen}
                className="md:hidden inline-flex items-center gap-2 px-3.5 py-2 bg-[var(--bg-surface)] text-xs font-semibold text-[var(--ink)] border border-[var(--rule)] cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Filter</span>
              </button>

              <div className="flex items-center gap-2 ml-auto sm:ml-0">
                <label
                  htmlFor={`catalog-sort-${lockedCategory ?? "all"}`}
                  className="text-xs text-[var(--ink-muted)] whitespace-nowrap"
                >
                  Sort
                </label>
                <select
                  id={`catalog-sort-${lockedCategory ?? "all"}`}
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortOption)}
                  className="px-3 py-2 bg-[var(--bg-surface)] text-xs sm:text-sm font-medium text-[var(--ink)] border border-[var(--rule)] focus:outline-none focus:border-[var(--accent)]"
                >
                  <option value="featured">Featured</option>
                  <option value="newest">Newest</option>
                  <option value="name-asc">Name: A to Z</option>
                  <option value="name-desc">Name: Z to A</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Subcategory Links (Simple horizontal index on desktop, drawer on mobile) */}
        <div
          className={`${
            mobileFiltersOpen ? "block" : "hidden"
          } md:flex flex-wrap items-center justify-between gap-4 pt-2`}
        >
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button
              type="button"
              onClick={() => setSubcategory("all")}
              className={`text-xs sm:text-sm transition-colors cursor-pointer ${
                validSubcategory === "all"
                  ? "font-semibold text-[var(--ink)] underline underline-offset-4"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
              }`}
            >
              All Types
            </button>
            {availableSubcategories.map((sub) => (
              <button
                key={sub.slug}
                type="button"
                onClick={() => setSubcategory(sub.slug)}
                className={`text-xs sm:text-sm transition-colors cursor-pointer ${
                  validSubcategory === sub.slug
                    ? "font-semibold text-[var(--ink)] underline underline-offset-4"
                    : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs text-[var(--ink-muted)] mt-3 md:mt-0">
            {!lockedCategory && (
              <span>
                <span className="font-semibold text-[var(--ink)] tabular-nums">
                  {results.length}
                </span>{" "}
                {results.length === 1 ? "product" : "products"}
              </span>
            )}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent)] hover:underline underline-offset-4 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset filters</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Product Grid or Empty State */}
      {results.length > 0 ? (
        <ProductGrid products={results} tone={tone} />
      ) : (
        <div className="border border-[var(--rule)] bg-[var(--bg-surface)] p-10 sm:p-16 text-center space-y-4">
          <p className="font-display text-2xl font-semibold text-[var(--ink)]">
            No matching products found
          </p>
          <p className="text-sm text-[var(--ink-muted)] max-w-md mx-auto">
            Try searching for &ldquo;lamp&rdquo;, &ldquo;PS5&rdquo;, &ldquo;acne&rdquo;, or
            &ldquo;keychain&rdquo;, or clear active filters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--ink)] text-white text-sm font-semibold hover:bg-[var(--accent)] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Show all products</span>
          </button>
        </div>
      )}
    </div>
  );
}
