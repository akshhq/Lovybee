"use client";

import { RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { orderedCategories } from "@/config/categories";
import { filterProducts, getActiveSubcategories } from "@/lib/catalog";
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
  const initialSubcategory =
    (searchParams.get("subcategory") as SubcategorySlug | null) ?? "all";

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

interface CatalogExplorerInnerProps {
  lockedCategory?: PrimaryCategorySlug;
  initialQuery: string;
  initialCategory: PrimaryCategorySlug | "all";
  initialSubcategory: SubcategorySlug | "all";
}

function CatalogExplorerInner({
  lockedCategory,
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
    <div className="space-y-6">
      {/* Top Search + Sort + Mobile Toggle Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-white p-3.5 sm:p-4 rounded-3xl border border-[var(--border-subtle)] shadow-[var(--shadow-soft)]">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products by name or keyword..."
            aria-label="Search products"
            className="w-full pl-11 pr-9 py-2.5 rounded-full bg-[var(--bg-soft)] text-sm text-[#252525] placeholder:text-[#7D7177] border border-transparent focus:border-[var(--accent)] focus:bg-white focus:outline-none transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search query"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[var(--ink-muted)] hover:text-[#252525]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5 justify-between md:justify-end">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--bg-soft)] text-xs font-semibold text-[#252525] border border-[var(--border-subtle)]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>

          <div className="flex items-center gap-2">
            <label
              htmlFor="catalog-sort"
              className="text-xs font-medium text-[var(--ink-muted)] whitespace-nowrap"
            >
              Sort by
            </label>
            <select
              id="catalog-sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="px-3.5 py-2 rounded-full bg-[var(--bg-soft)] text-xs sm:text-sm font-medium text-[#252525] border border-[var(--border-subtle)] focus:outline-none focus:border-[var(--accent)]"
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
            </select>
          </div>
        </div>
      </div>

      {/* Filters Panel (Always visible on desktop, collapsible on mobile) */}
      <div className={`${mobileFiltersOpen ? "block" : "hidden"} md:block space-y-4`}>
        {!lockedCategory && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] mr-1">
              Collection:
            </span>
            <button
              type="button"
              onClick={() => {
                setCategory("all");
                setSubcategory("all");
              }}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                effectiveCategory === "all"
                  ? "bg-[var(--accent)] text-[var(--accent-contrast)]"
                  : "bg-white text-[var(--ink)] border border-[var(--border-subtle)] hover:bg-[var(--bg-soft)]"
              }`}
            >
              All Collections
            </button>
            {orderedCategories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => {
                  setCategory(cat.slug);
                  setSubcategory("all");
                }}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors ${
                  effectiveCategory === cat.slug
                    ? "bg-[var(--accent)] text-[var(--accent-contrast)]"
                    : "bg-white text-[var(--ink)] border border-[var(--border-subtle)] hover:bg-[var(--bg-soft)]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] mr-1">
            Category:
          </span>
          <button
            type="button"
            onClick={() => setSubcategory("all")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
              validSubcategory === "all"
                ? "bg-[#252525] text-white"
                : "bg-white text-[var(--ink-muted)] border border-[var(--border-subtle)] hover:text-[#252525]"
            }`}
          >
            All
          </button>
          {availableSubcategories.map((sub) => (
            <button
              key={sub.slug}
              type="button"
              onClick={() => setSubcategory(sub.slug)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                validSubcategory === sub.slug
                  ? "bg-[#252525] text-white"
                  : "bg-white text-[var(--ink-muted)] border border-[var(--border-subtle)] hover:text-[#252525]"
              }`}
            >
              {sub.name}
            </button>
          ))}
        </div>
      </div>

      {/* Count & Clear Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[var(--ink-muted)]">
        <p>
          Showing <span className="font-semibold text-[#252525]">{results.length}</span>{" "}
          {results.length === 1 ? "product" : "products"}
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-[var(--border-subtle)] text-xs font-semibold text-[#923D62] hover:bg-[#FFF1F5] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear all filters</span>
          </button>
        )}
      </div>

      {/* Product Grid or Empty State */}
      <AnimatePresence mode="wait">
        {results.length > 0 ? (
          <motion.div
            key={`${effectiveCategory}-${validSubcategory}-${sort}-${query}`}
            initial={{ opacity: 0.4, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0.4 }}
            transition={{ duration: 0.2 }}
          >
            <ProductGrid products={results} />
          </motion.div>
        ) : (
          <motion.div
            key="empty-results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-3xl bg-white border border-[var(--border-subtle)] p-10 sm:p-14 text-center space-y-4"
          >
            <p className="font-display text-2xl font-semibold text-[#252525]">
              No matching products found
            </p>
            <p className="text-sm text-[var(--ink-muted)] max-w-md mx-auto">
              Try a different keyword—such as &ldquo;lamp&rdquo;, &ldquo;PS5&rdquo;,
              &ldquo;acne&rdquo;, or &ldquo;keychain&rdquo;—or reset your filters to view the full
              catalogue.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#923D62] text-white text-sm font-semibold hover:bg-[#7A3151] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Filters</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
