"use client";

import Link from "next/link";
import { AnalyticsPreferencesButton } from "@/components/GoogleAnalytics";
import { ArrowUpRight } from "@/components/BrandIcons";
import { footerPageLinks, footerShelves } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/assets";
import { useCatalog } from "./LiveCatalog";

function scrollToTop() {
  document.getElementById("storefront-home")?.focus({preventScroll:true});
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({top:0, behavior:reduced ? "instant" : "smooth"});
}

function SupportEmail() {
  return <a href={`mailto:${siteConfig.contact.email}`} className="block break-all py-1 underline underline-offset-4 hover:text-glow">{siteConfig.contact.email}</a>;
}

function WebsiteCredit() {
  return (
    <span className="block font-sans text-caption font-normal normal-case tracking-normal text-paper/65">
      Website by{" "}
      <a
        href="https://aksh.is-a.dev/akshhq.html"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="AkshHQ Studio Portfolio (opens in a new tab)"
        className="inline-block py-1 underline decoration-current/40 underline-offset-4 transition-colors hover:text-glow focus-visible:text-glow"
      >
        AkshHQ
      </a>
    </span>
  );
}

export function Footer() {
  const { products } = useCatalog();
  const shelves = footerShelves(new Set(products.map((p) => p.subcategory)));

  return (
    <footer className="on-dark relative overflow-hidden rounded-t-panel bg-ink text-paper">
      {/* Mobile footer */}
      <div className="px-5 pb-8 pt-9 md:hidden">
        <div>
          <Link href="/" aria-label={`${siteConfig.brand.name} home`} className="inline-block rounded-pill">
            <img
              src={assetUrl(siteConfig.brand.logo.src)}
              alt={siteConfig.brand.logo.alt}
              width={44}
              height={44}
              loading="lazy"
              className="h-11 w-11 rounded-pill bg-blush/95 object-cover ring-1 ring-white/15"
            />
          </Link>
          <p className="mt-5 text-balance font-display text-display leading-[1.08] tracking-[-0.02em] text-paper">
            Little things. Lovely living.
          </p>
          <p className="mt-3 max-w-sm text-body leading-relaxed text-paper/85">
            {siteConfig.brand.shortDescription}
          </p>
        </div>

        <div className="mt-7 flex flex-col gap-3">
          <a
            href={siteConfig.social.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-glow w-full justify-center gap-2 px-5"
          >
            <span>Follow {siteConfig.social.instagramHandle}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.6} />
          </a>
          <Link
            href="/contact/?type=custom"
            className="btn btn-line w-full justify-center gap-2 px-5"
          >
            <span>Custom 3D Print</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" strokeWidth={1.5} />
          </Link>
        </div>

        <div className="mt-8 divide-y divide-white/[0.14] border-y border-white/[0.14]">
          {shelves.map((shelf, index) => (
            <details key={shelf.href} open={index === 0} className="group">
              <summary className="flex min-h-[3.25rem] cursor-pointer list-none items-center justify-between gap-4 py-3 text-[1rem] font-medium text-paper marker:hidden [&::-webkit-details-marker]:hidden">
                <span>{shelf.label}</span>
                <span aria-hidden="true" className="text-xl font-light leading-none text-paper/85">
                  <span className="group-open:hidden">+</span>
                  <span className="hidden group-open:inline">−</span>
                </span>
              </summary>
              <nav aria-label={`${shelf.label} mobile`} className="pb-4">
                <ul className="space-y-1 text-body">
                  {shelf.children.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="flex min-h-10 items-center text-paper/85 transition-colors hover:text-glow"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link
                      href={shelf.href}
                      className="flex min-h-10 items-center gap-1.5 text-glow transition-colors hover:text-paper"
                    >
                      <span>Browse collection<span className="sr-only"> · {shelf.label}</span></span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </li>
                </ul>
              </nav>
            </details>
          ))}

          <details className="group">
            <summary className="flex min-h-[3.25rem] cursor-pointer list-none items-center justify-between gap-4 py-3 text-[1rem] font-medium text-paper marker:hidden [&::-webkit-details-marker]:hidden">
              <span>Help &amp; Information</span>
              <span aria-hidden="true" className="text-xl font-light leading-none text-paper/85">
                <span className="group-open:hidden">+</span>
                <span className="hidden group-open:inline">−</span>
              </span>
            </summary>
            <nav aria-label="Help and information mobile" className="pb-4">
              <ul className="space-y-1 text-body">
                {footerPageLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="flex min-h-10 items-center text-paper/85 transition-colors hover:text-glow"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </details>
        </div>

        <nav aria-label="Quick links mobile" className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-2 text-ui text-paper/85 [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center">
          <Link href="/shop/" className="transition-colors hover:text-paper">
            All Products
          </Link>
          <span aria-hidden="true" className="text-paper/85">·</span>
          <Link href="/account/" className="transition-colors hover:text-paper">
            My Account
          </Link>
          <span aria-hidden="true" className="text-paper/85">·</span>
          <Link href="/contact/" className="transition-colors hover:text-paper">
            Contact
          </Link>
        </nav>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1 text-ui leading-snug text-paper/85">
            <p>
              © {siteConfig.copyrightYear} {siteConfig.brand.name} · {siteConfig.contact.locationLabel}
            </p>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <Link href="/privacy-policy/" className="underline-offset-4 hover:text-paper hover:underline">
                Privacy Policy
              </Link>
              <span aria-hidden="true" className="text-paper/85">·</span>
              <Link href="/terms/" className="underline-offset-4 hover:text-paper hover:underline">
                Terms of Use
              </Link>
            </p>
            <SupportEmail />
            <AnalyticsPreferencesButton />
            <WebsiteCredit />
          </div>
          <button
            type="button"
            onClick={scrollToTop}
            className="btn btn-line min-h-11 shrink-0 gap-1.5 px-4"
          >
            <span>Back to top</span>
            <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>

      {/* Desktop footer */}
      <div className="hidden pb-6 md:block">
        <div className="mx-auto max-w-[88rem] px-5 pt-12 sm:px-8 lg:pt-16">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-display text-lead leading-tight text-paper">
                Little things.
                <br />
                Lovely living.
              </p>
              <p className="mt-5 max-w-xs text-body leading-relaxed text-paper/85">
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
                    <Link href={shelf.href} className="transition-colors hover:text-paper">
                      {shelf.label}
                    </Link>
                  </h2>
                  <ul className="mt-4 space-y-3 text-body">
                    {shelf.children.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="text-paper/85 transition-colors duration-300 ease-[var(--ease-agency)] hover:text-glow"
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
                <ul className="mt-4 space-y-3 text-body">
                  {footerPageLinks.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="text-paper/85 transition-colors duration-300 ease-[var(--ease-agency)] hover:text-glow"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </div>

          <div className="label mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-paper/85 sm:flex-row sm:justify-between">
            <p className="flex items-center gap-4">
              © {siteConfig.copyrightYear} {siteConfig.brand.name}
              <span className="border-l border-white/20 pl-4"><WebsiteCredit /></span>
            </p>
            <p className="flex flex-wrap gap-4">
              <SupportEmail />
            <AnalyticsPreferencesButton />
              <Link href="/contact/" className="underline underline-offset-4">
                Customer support
              </Link>
            </p>
          </div>
        </div>

        <p
          aria-hidden="true"
          className="layered layered-blush pointer-events-none mt-6 select-none whitespace-nowrap text-center font-display text-[clamp(3rem,12vw,10rem)] leading-[1.08] tracking-[-0.04em] opacity-85"
        >
          LovyBee
        </p>
      </div>
    </footer>
  );
}
