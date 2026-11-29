"use client";

import { ChevronDown, Menu, Search, X } from "lucide-react";
import { InstagramIcon } from "./BrandIcons";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { categoryConfigs } from "@/config/categories";
import { primaryNavigation } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/assets";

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
    const onScroll = () => setScrolled(window.scrollY > 12);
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
      className={`sticky top-0 z-40 transition-all duration-300 bg-white ${scrolled
          ? "border-b border-[#252525]/12 shadow-[0_8px_24px_-18px_rgba(37,37,37,0.22)]"
          : "border-b border-[#252525]/8"
        }`}
      onMouseLeave={() => setActiveMenu(null)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 shrink-0 group"
            aria-label={`${siteConfig.brand.name} Home`}
          >
            <img
              src={assetUrl(siteConfig.brand.logo.src)}
              alt={siteConfig.brand.logo.alt}
              width={44}
              height={44}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover ring-1 ring-[#E89AB5]/50 shadow-sm transition-transform duration-300 group-hover:scale-105"
            />
            <div className="flex flex-col leading-none">
              <span className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#252525]">
                Lovy<span className="text-[#923D62]">Bee</span>
              </span>
              <span className="text-[10px] tracking-[0.16em] uppercase text-[#6D5F66] mt-0.5 hidden sm:block">
                3D Creations &amp; Beauty
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {primaryNavigation.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(item.href);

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
                      className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-sm font-medium transition-colors ${isActive || open
                          ? "text-[#923D62] bg-[#FFF1F5]"
                          : "text-[#252525] hover:text-[#923D62] hover:bg-[#FFF1F5]/60"
                        }`}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""
                          }`}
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
                  className={`px-3.5 py-2 rounded-full text-sm font-medium transition-colors ${isActive
                      ? "text-[#923D62] bg-[#FFF1F5]"
                      : "text-[#252525] hover:text-[#923D62] hover:bg-[#FFF1F5]/60"
                    }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Utility Icons (Inline search pill on xl + Search icon & Instagram — no cart/account) */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search products"
              aria-expanded={searchOpen}
              className="hidden xl:inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FFF9F5] border border-[#252525]/12 text-xs text-[#6D5F66] hover:border-[#923D62] hover:text-[#252525] transition-colors cursor-pointer"
            >
              <Search className="w-3.5 h-3.5 text-[#923D62]" />
              <span>Search products...</span>
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search products"
              aria-expanded={searchOpen}
              className="xl:hidden p-2.5 rounded-full text-[#252525] hover:text-[#923D62] hover:bg-[#FFF1F5] transition-colors cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>

            <a
              href={siteConfig.social.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow Lovy Bee on Instagram"
              className="p-2.5 rounded-full text-[#252525] hover:text-[#923D62] hover:bg-[#FFF1F5] transition-colors"
            >
              <InstagramIcon className="w-5 h-5" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="lg:hidden p-2.5 rounded-full text-[#252525] hover:text-[#923D62] hover:bg-[#FFF1F5] transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Quick Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden border-t border-[var(--border-subtle)] bg-white"
          >
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2"
            >
              <Search className="w-4 h-4 text-[#6D5F66] shrink-0" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search lamps, PS5 stands, acne patches, keychains..."
                aria-label="Search Lovy Bee catalogue"
                className="w-full bg-transparent text-sm text-[#252525] placeholder:text-[#7D7177] focus:outline-none py-1.5"
              />
              <button
                type="submit"
                className="px-4 py-1.5 rounded-full bg-[#923D62] text-white text-xs font-semibold hover:bg-[#7A3151] transition-colors shrink-0"
              >
                Search
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Mega Menu */}
      <AnimatePresence>
        {activeMenu && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="hidden lg:block absolute left-0 right-0 top-full bg-white border-b border-[var(--border-subtle)] shadow-[0_24px_48px_-24px_rgba(37,37,37,0.2)]"
          >
            {(() => {
              const cat = categoryConfigs[activeMenu];
              return (
                <div className="max-w-7xl mx-auto px-8 py-7 grid grid-cols-12 gap-8 items-center">
                  <div className="col-span-4 space-y-2.5">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#923D62]">
                      {cat.eyebrow}
                    </p>
                    <h3 className="font-display text-2xl font-semibold text-[#252525]">
                      {cat.name}
                    </h3>
                    <p className="text-sm text-[#5E5459] leading-relaxed">
                      {cat.shortDescription}
                    </p>
                    <Link
                      href={cat.href}
                      className="inline-flex items-center gap-2 pt-1 text-sm font-semibold text-[#923D62] hover:underline underline-offset-4"
                    >
                      Explore {cat.name} Collection
                    </Link>
                  </div>

                  <div className="col-span-5 grid grid-cols-2 gap-3">
                    {cat.subcategories.map((sub) => (
                      <Link
                        key={sub.slug}
                        href={`/shop/?category=${cat.slug}&subcategory=${sub.slug}`}
                        className="group p-3.5 rounded-2xl border border-[#252525]/8 bg-[#FFF9F5] hover:bg-[#FFF1F5] hover:border-[#E89AB5]/60 transition-colors"
                      >
                        <div className="text-sm font-semibold text-[#252525] group-hover:text-[#923D62]">
                          {sub.name}
                        </div>
                        <p className="text-xs text-[#6D5F66] mt-1 line-clamp-2">
                          {sub.description}
                        </p>
                      </Link>
                    ))}
                  </div>

                  <div className="col-span-3">
                    <Link
                      href={cat.href}
                      className="block relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#F5EFEA] group"
                    >
                      <img
                        src={assetUrl(cat.coverImage)}
                        alt={cat.coverAlt}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </Link>
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Hamburger Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:hidden overflow-hidden border-t border-[var(--border-subtle)] bg-white"
          >
            <nav className="px-4 py-5 space-y-2 max-h-[80vh] overflow-y-auto" aria-label="Mobile navigation">
              {primaryNavigation.map((item) => {
                const cat = item.categoryKey ? categoryConfigs[item.categoryKey] : null;
                return (
                  <div key={item.href} className="border-b border-[#252525]/6 pb-2 last:border-b-0">
                    <Link
                      href={item.href}
                      className="block py-2 px-3 rounded-xl text-base font-semibold text-[#252525] hover:bg-[#FFF1F5] hover:text-[#923D62]"
                    >
                      {item.label}
                    </Link>
                    {cat && (
                      <div className="pl-4 mt-1 grid grid-cols-1 gap-1">
                        {cat.subcategories.map((sub) => (
                          <Link
                            key={sub.slug}
                            href={`/shop/?category=${cat.slug}&subcategory=${sub.slug}`}
                            className="py-1.5 px-3 rounded-lg text-sm text-[#5E5459] hover:text-[#923D62] hover:bg-[#FFF1F5]/70"
                          >
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="pt-3 flex items-center justify-between px-3">
                <a
                  href={siteConfig.social.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#923D62]"
                >
                  <InstagramIcon className="w-4 h-4" />
                  <span>{siteConfig.social.instagramHandle}</span>
                </a>
                <Link
                  href="/shop/"
                  className="px-4 py-2 rounded-full bg-[#923D62] text-white text-xs font-semibold"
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
