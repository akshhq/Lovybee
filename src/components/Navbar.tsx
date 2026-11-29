"use client";

import { ChevronDown, Menu, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { categoryConfigs } from "@/config/categories";
import { primaryNavigation } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/assets";
import { InstagramIcon } from "./BrandIcons";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [navOverlay, setNavOverlay] = useState<{
    path: string | null;
    activeMenu: "3d-creations" | "beauty-lifestyle" | null;
    mobileOpen: boolean;
    searchOpen: boolean;
  }>({
    path: pathname,
    activeMenu: null,
    mobileOpen: false,
    searchOpen: false,
  });
  const [searchValue, setSearchValue] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isCurrentPath = navOverlay.path === pathname;
  const activeMenu = isCurrentPath ? navOverlay.activeMenu : null;
  const mobileOpen = isCurrentPath ? navOverlay.mobileOpen : false;
  const searchOpen = isCurrentPath ? navOverlay.searchOpen : false;

  const setActiveMenu = (next: "3d-creations" | "beauty-lifestyle" | null) =>
    setNavOverlay((prev) => ({
      path: pathname,
      activeMenu: next,
      mobileOpen: prev.path === pathname ? prev.mobileOpen : false,
      searchOpen: prev.path === pathname ? prev.searchOpen : false,
    }));

  const setMobileOpen = (updater: boolean | ((prev: boolean) => boolean)) =>
    setNavOverlay((prev) => {
      const curr = prev.path === pathname ? prev.mobileOpen : false;
      return {
        path: pathname,
        activeMenu: null,
        mobileOpen: typeof updater === "function" ? updater(curr) : updater,
        searchOpen: false,
      };
    });

  const setSearchOpen = (updater: boolean | ((prev: boolean) => boolean)) =>
    setNavOverlay((prev) => {
      const curr = prev.path === pathname ? prev.searchOpen : false;
      return {
        path: pathname,
        activeMenu: null,
        mobileOpen: false,
        searchOpen: typeof updater === "function" ? updater(curr) : updater,
      };
    });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchValue.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(q ? `/shop/?q=${encodeURIComponent(q)}` : "/shop/");
  };

  return (
    <header
      className={`sticky top-0 z-40 bg-[var(--bg-page)]/95 backdrop-blur-sm transition-colors duration-200 ${
        scrolled ? "border-b border-[var(--rule-strong)]" : "border-b border-[var(--rule)]"
      }`}
      onMouseLeave={() => setActiveMenu(null)}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between h-16 sm:h-[72px] gap-6">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 shrink-0 group"
            aria-label={`${siteConfig.brand.name} Home`}
          >
            <img
              src={assetUrl(siteConfig.brand.logo.src)}
              alt={siteConfig.brand.logo.alt}
              width={40}
              height={40}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-[var(--rule)]"
            />
            <span className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[var(--ink)]">
              Lovy<span className="text-[var(--accent)]">Bee</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
            {primaryNavigation.map((item) => {
              const isActive = pathname?.startsWith(item.href);

              if (item.hasMegaMenu && item.categoryKey) {
                const catKey = item.categoryKey;
                const open = activeMenu === catKey;
                return (
                  <div
                    key={item.href}
                    className="relative"
                    onMouseEnter={() => setActiveMenu(catKey)}
                  >
                    <Link
                      href={item.href}
                      onFocus={() => setActiveMenu(catKey)}
                      className={`inline-flex items-center gap-1 py-2 text-sm font-medium border-b-2 transition-colors ${
                        isActive || open
                          ? "border-[var(--accent)] text-[var(--ink)]"
                          : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
                      }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          open ? "rotate-180" : ""
                        }`}
                        strokeWidth={1.75}
                      />
                    </Link>
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onMouseEnter={() => setActiveMenu(null)}
                  className={`py-2 text-sm font-medium border-b-2 transition-colors ${
                    isActive
                      ? "border-[var(--accent)] text-[var(--ink)]"
                      : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions: Search + Instagram + Mobile Drawer Toggle */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search products"
              aria-expanded={searchOpen}
              className="inline-flex items-center gap-2 px-3 py-2 text-sm text-[var(--ink)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" strokeWidth={1.75} />
              <span className="hidden sm:inline text-xs font-medium">Search</span>
            </button>

            <a
              href={siteConfig.social.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow Lovy Bee on Instagram"
              className="p-2 text-[var(--ink)] hover:text-[var(--accent)] transition-colors"
            >
              <InstagramIcon className="w-[18px] h-[18px]" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="lg:hidden p-2 text-[var(--ink)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" strokeWidth={1.75} />
              ) : (
                <Menu className="w-5 h-5" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Quick Search Strip */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden border-t border-[var(--rule)] bg-[var(--bg-surface)]"
          >
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-3xl mx-auto px-4 sm:px-8 py-3 flex items-center gap-3"
            >
              <Search className="w-4 h-4 text-[var(--ink-muted)] shrink-0" strokeWidth={1.75} />
              <input
                ref={searchInputRef}
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search lamps, controller stands, acne patches, keychains..."
                aria-label="Search Lovy Bee catalogue"
                className="w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)]/70 focus:outline-none py-1"
              />
              <button
                type="submit"
                className="px-4 py-1.5 bg-[var(--ink)] text-white text-xs font-semibold hover:bg-[var(--accent)] transition-colors shrink-0 cursor-pointer"
              >
                Find
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Subcategory Menu */}
      <AnimatePresence>
        {activeMenu && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16 }}
            className="hidden lg:block absolute left-0 right-0 top-full bg-[var(--bg-surface)] border-b border-[var(--rule-strong)]"
          >
            {(() => {
              const cat = categoryConfigs[activeMenu];
              return (
                <div className="max-w-[1440px] mx-auto px-12 py-8 grid grid-cols-12 gap-10 items-center">
                  <div className="col-span-4 space-y-3">
                    <h3 className="font-display text-2xl font-semibold text-[var(--ink)]">
                      {cat.name}
                    </h3>
                    <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                      {cat.shortDescription}
                    </p>
                    <Link
                      href={cat.href}
                      className="inline-block pt-1 text-sm font-semibold text-[var(--ink)] underline underline-offset-4 hover:text-[var(--accent)]"
                    >
                      Open {cat.name}
                    </Link>
                  </div>

                  <div className="col-span-5 grid grid-cols-2 gap-x-6 gap-y-4">
                    {cat.subcategories.map((sub) => (
                      <Link
                        key={sub.slug}
                        href={`/shop/?category=${cat.slug}&subcategory=${sub.slug}`}
                        className="group py-2 border-b border-[var(--rule)] hover:border-[var(--accent)] transition-colors"
                      >
                        <div className="text-sm font-semibold text-[var(--ink)] group-hover:text-[var(--accent)]">
                          {sub.name}
                        </div>
                        <p className="text-xs text-[var(--ink-muted)] mt-0.5 line-clamp-1">
                          {sub.description}
                        </p>
                      </Link>
                    ))}
                  </div>

                  <div className="col-span-3">
                    <Link href={cat.href} className="block aspect-[4/3] overflow-hidden bg-[var(--bg-subtle)] group">
                      <img
                        src={assetUrl(cat.coverImage)}
                        alt={cat.coverAlt}
                        className="w-full h-full object-cover transition-transform duration-500 ease-[var(--ease-editorial)] group-hover:scale-[1.03]"
                      />
                    </Link>
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="lg:hidden overflow-hidden border-t border-[var(--rule)] bg-[var(--bg-surface)]"
          >
            <nav className="px-5 py-6 space-y-4 max-h-[82vh] overflow-y-auto" aria-label="Mobile navigation">
              {primaryNavigation.map((item) => {
                const cat = item.categoryKey ? categoryConfigs[item.categoryKey] : null;
                return (
                  <div key={item.href} className="border-b border-[var(--rule)] pb-3 last:border-b-0">
                    <Link
                      href={item.href}
                      className="block py-1.5 font-display text-lg font-semibold text-[var(--ink)] hover:text-[var(--accent)]"
                    >
                      {item.label}
                    </Link>
                    {cat && (
                      <div className="pl-3 mt-1.5 space-y-1">
                        {cat.subcategories.map((sub) => (
                          <Link
                            key={sub.slug}
                            href={`/shop/?category=${cat.slug}&subcategory=${sub.slug}`}
                            className="block py-1 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)]"
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="pt-2 flex items-center justify-between">
                <a
                  href={siteConfig.social.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink)]"
                >
                  <InstagramIcon className="w-4 h-4" />
                  <span>{siteConfig.social.instagramHandle}</span>
                </a>
                <Link
                  href="/shop/"
                  className="px-5 py-2 bg-[var(--ink)] text-white text-xs font-semibold"
                >
                  Shop All
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
