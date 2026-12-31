import type { Product } from "@/types/catalog";
import { ProductCard } from "./ProductCard";

interface ProductGridProps {
  products: Product[];
  columns?: "4" | "3" | "2";
}

export function ProductGrid({ products, columns = "4" }: ProductGridProps) {
  const gridCols =
    columns === "2" ? "grid-cols-2" : columns === "3"
      ? "grid-cols-2 md:grid-cols-3"
      : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4";

  return (
    <div><h2 className="sr-only">Products</h2><div className={`grid ${gridCols} gap-3 sm:gap-6 sm:gap-y-8`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div></div>
  );
}
