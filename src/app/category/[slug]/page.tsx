import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CategoryProducts } from "@/components/CategoryProducts";
import { JsonLd } from "@/components/JsonLd";
import { categoryConfigs, categoryHref, collectionHref } from "@/config/categories";
import { guides } from "@/lib/buying";
import { getActiveSubcategories, getVisibleProducts } from "@/lib/catalog";
import { mainPhoto } from "@/lib/productMedia";
import { buildCollectionJsonLd, buildPageMetadata } from "@/lib/seo";

export const dynamicParams = false;
export function generateStaticParams() {
  return getActiveSubcategories().map(({ slug }) => ({ slug }));
}
type Props = { params: Promise<{ slug: string }> };

function categoryPage(slug: string) {
  const category = getActiveSubcategories().find(c => c.slug === slug);
  if (!category) notFound();
  const parent = categoryConfigs[category.category];
  const products = getVisibleProducts().filter(p => p.subcategory === slug);
  const guide = guides[category.slug];
  const title = guide?.title ?? category.name;
  const description = guide?.intro ?? `Explore ${category.name} in LovyBee’s ${parent.name} collection. ${products[0].shortDescription}`;
  return { category, parent, products, guide, title, description, path: categoryHref(category.slug) };
}

export async function generateMetadata({ params }: Props) {
  const { title, description, path, products } = categoryPage((await params).slug);
  const photo = mainPhoto(products[0]);
  return buildPageMetadata({ title, description, path, image: photo?.src, imageAlt: photo?.alt });
}

export default async function CategoryPage({ params }: Props) {
  const { category, parent, products, guide, title, description, path } = categoryPage((await params).slug);
  const compact = !!guide && products.length === 2;
  const breadcrumbs = [{ name: "Home", path: "/" }, { name: parent.name, path: parent.href }, { name: category.name, path }];
  return (
    <div data-theme={parent.theme} className="mx-auto max-w-[88rem] px-4 pt-5 pb-14 sm:px-8">
      <Breadcrumbs items={breadcrumbs.map(({ name, path }, i) => ({ label: name, href: i < 2 ? path : undefined }))} />
      <header className="my-8 max-w-3xl">
        <p className="label">{parent.name}</p>
        <h1 className="my-4 text-[clamp(2rem,5vw,4rem)] leading-tight">{title}</h1>
        <p className="max-w-prose text-lg leading-relaxed text-ink-soft">{description}</p>
      </header>
      <div className={compact ? "grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.5fr_1fr]" : "grid grid-cols-1 gap-10"}>
        <CategoryProducts slug={category.slug} />
        {guide && <section className="rounded-3xl bg-paper-deep p-6 sm:p-10">
          <h2 className="mb-3 text-2xl">{guide.question}</h2>
          <p className="mb-4 max-w-prose leading-relaxed">{guide.answer}</p>
          <Link href="/contact/" className="font-semibold underline underline-offset-4">Ask about a product</Link>
        </section>}
      </div>
      <Link className="btn mt-8" href={collectionHref(parent.slug, category.slug)}>Filter {category.name}</Link>
      <JsonLd data={buildCollectionJsonLd({ name: title, description, path, products, breadcrumbs })} />
    </div>
  );
}
