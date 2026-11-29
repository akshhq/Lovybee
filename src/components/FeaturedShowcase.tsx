"use client";

import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import type { PrimaryCategorySlug, Product } from "@/types/catalog";
import { ProductGrid } from "./ProductGrid";

interface FeaturedShowcaseProps {
  allProducts: Product[];
  totalCount: number;
}

const tabs: { id: "all" | PrimaryCategorySlug; label: string }[] = [
  { id: "all", label: "All Highlights" },
  { id: "beauty-lifestyle", label: "Beauty & Lifestyle" },
  { id: "3d-creations", label: "3D Creations" },
];

export function FeaturedShowcase({
  allProducts,
  totalCount,
}: FeaturedShowcaseProps) {
  const [activeTab, setActiveTab] = useState<"all" | PrimaryCategorySlug>("all");

  const visibleList =
    activeTab === "all"
      ? allProducts.filter((p) => p.featured).slice(0, 8)
      : allProducts.filter((p) => p.category === activeTab).slice(0, 8);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-3">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525]">
            Featured Products
          </h2>

          {/* Interactive Collection Tabs (Foxtale / Plum pattern) */}
          <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-full bg-white border border-[#252525]/10">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    active ? "text-white" : "text-[#5E5459] hover:text-[#252525]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="featured-collection-tab"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#923D62]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <Link
          href={activeTab === "all" ? "/shop/" : `/${activeTab}/`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#923D62] hover:underline underline-offset-4 shrink-0"
        >
          <span>
            {activeTab === "all"
              ? `Shop All ${totalCount} Products`
              : `Explore ${tabs.find((t) => t.id === activeTab)?.label}`}
          </span>
          <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
        </Link>
      </div>

      <ProductGrid products={visibleList} />
    </div>
  );
}
