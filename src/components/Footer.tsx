"use client";
import { useCatalog } from "./LiveCatalog";
import { ArrowUpRight } from "@/components/BrandIcons";
import Link from "next/link";
import { footerPageLinks, footerShelves } from "@/config/navigation";
import { siteConfig } from "@/config/site";

export function Footer() {
  const {products} = useCatalog();
  const shelves = footerShelves(new Set(products.map(p => p.subcategory)));
  return (
    <footer className="lamp-room on-dark relative overflow-hidden rounded-t-[2.25rem]">
      <div className="mx-auto max-w-[88rem] px-5 pt-12 sm:px-8 lg:pt-16">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-display text-3xl leading-tight text-paper sm:text-4xl">
              Little things.
              <br />
              Lovely living.
            </p>
            <p className="mt-5 max-w-xs text-[0.95rem] leading-relaxed text-paper/75">
              {siteConfig.brand.shortDescription}
            </p>
            <div className="mt-7">
              <a
                href={siteConfig.social.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-glow group"
              >
                <span>{siteConfig.social.instagramHandle}</span>
                <span className="btn-disc" aria-hidden="true">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.35} />
                </span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:col-span-8">
            {shelves.map((shelf) => (
              <nav key={shelf.href} aria-label={shelf.label}>
                <h2 className="label text-glow">
                  <Link href={shelf.href} className="hover:text-paper transition-colors">
                    {shelf.label}
                  </Link>
                </h2>
                <ul className="mt-4 space-y-3 text-[0.95rem]">
                  {shelf.children.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-paper/75 transition-colors duration-300 ease-[var(--ease-agency)] hover:text-glow"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            <nav aria-label="Pages" className="col-span-2 sm:col-span-1">
              <h2 className="label text-glow">Help &amp; information</h2>
              <ul className="mt-4 space-y-3 text-[0.95rem]">
                {footerPageLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-paper/75 transition-colors duration-300 ease-[var(--ease-agency)] hover:text-glow"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div className="label mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-paper/60 sm:flex-row sm:justify-between">
          <p>
            © {siteConfig.copyrightYear} {siteConfig.brand.name}
          </p>
          <p><Link href="/contact/" className="underline underline-offset-4">Customer support</Link></p>
        </div>
      </div>

      <p
        aria-hidden="true"
        className="layered layered-blush pointer-events-none mt-6 select-none whitespace-nowrap text-center font-display text-[clamp(3rem,12vw,10rem)] leading-[1.08] tracking-[-0.04em] opacity-85"
      >
        Lovy Bee
      </p>
    </footer>
  );
}
