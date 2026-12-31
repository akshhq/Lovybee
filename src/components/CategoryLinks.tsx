import Link from "next/link";
import { categoryHref } from "@/config/categories";
import { getActiveSubcategories } from "@/lib/catalog";
import type { PrimaryCategorySlug } from "@/types/catalog";

export function CategoryLinks({ parent }: { parent?: PrimaryCategorySlug }) {
  const categories = getActiveSubcategories(parent);
  if (!categories.length) return null;
  return (
    <nav aria-label="Buying guides" className="mx-auto max-w-[88rem] px-4 py-10 text-center sm:px-8">
      <h2 className="mb-5 text-3xl">Buying guides</h2>
      <ul className="flex flex-wrap justify-center gap-3">
        {categories.map(c => <li key={c.slug}>
          <Link className="inline-flex min-h-11 items-center rounded-full border border-current px-5 text-sm font-semibold hover:underline" href={categoryHref(c.slug)}>{c.name}</Link>
        </li>)}
      </ul>
    </nav>
  );
}
