import type { Product } from "@/types/catalog";
import { ProductCard } from "./ProductCard";

interface ProductGridProps {
  products: Product[];
  columns?: "4" | "3";
  tone?: "editorial" | "beauty" | "3d";
}

export function ProductGrid({
  products,
  columns = "4",
  tone = "editorial",
}: ProductGridProps) {
  const gridCols =
    columns === "3"
      ? "grid-cols-2 md:grid-cols-3 gap-x-5 gap-y-10 sm:gap-x-8 sm:gap-y-12"
      : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-9 sm:gap-x-7 sm:gap-y-12";

  return (
    <div className={`grid ${gridCols}`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} tone={tone} />
      ))}
    </div>
  );
}
