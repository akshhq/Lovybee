"use client";

import { ArrowUpRight, CloseIcon as X, SearchIcon as Search } from "@/components/BrandIcons";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { categoryConfigs, collectionHref } from "@/config/categories";
import { primaryNavigation } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/assets";
import { useCatalog } from "./LiveCatalog";
import { ShoppingNav, AccountNav } from "./Shopping";
import styles from "./Navbar.module.css";

interface OverlayState {
  path: string;
  menu: boolean;
  search: boolean;
}

const AGENCY_EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

export function Navbar() {
  const {products} = useCatalog();
  const pathname = usePathname();
  const router = useRouter();
  const [ui, setUi] = useState<OverlayState>({ path: pathname, menu: false, search: false });
  const [expanded,setExpanded]=useState("");
  const [searchValue, setSearchValue] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const current: OverlayState =
    ui.path === pathname ? ui : { path: pathname, menu: false, search: false };
  const menuOpen = current.menu;
  const reduce = useReducedMotion();
  const searchOpen = current.search;

  const toggleMenu = () => setUi({ path: pathname, menu: !menuOpen, search: false });
  const toggleSearch = () => setUi({ path: pathname, menu: false, search: !searchOpen });
  const closeAll = () => {
    setExpanded("");
    setUi({ path: pathname, menu: false, search: false });
  };

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    const content = document.querySelectorAll("body main, body footer");
    if(menuOpen) content.forEach(node=>node.setAttribute("inert",""));
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      content.forEach(node=>node.removeAttribute("inert"));
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        document.querySelector<HTMLButtonElement>('header [aria-expanded="true"]')?.focus();
        closeAll();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchValue.trim();
    closeAll();
    router.push(q ? `/shop/?q=${encodeURIComponent(q)}` : "/shop/");
  };

  return (
    <header className="sticky top-0 z-40 px-2 pointer-events-none py-2 sm:py-3 sm:px-6">
      <div className="mx-auto bg-paper/95 backdrop-blur-2xl ring-1 ring-ink/8 shadow-[0_12px_36px_-14px_rgba(23,17,15,0.14)] text-ink flex w-full max-w-[78rem] items-center justify-between gap-1 pointer-events-auto rounded-full px-1.5 py-1.5 sm:px-3.5">
        <Link
          id="storefront-home"
          href="/"
          aria-label={`${siteConfig.brand.name} home`}
          className="flex shrink-0 items-center gap-2.5 rounded-full pl-1 pr-2 py-0.5 transition-opacity duration-300 ease-[var(--ease-agency)] hover:opacity-80"
        >
          <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full ring-1 ring-ink/10">
            <img
              src={assetUrl(siteConfig.brand.logo.src)}
              alt=""
              width={36}
              height={36}
              className="h-full w-full object-cover"
            />
          </span>
          <span className="hidden min-[410px]:inline font-display text-[1.1rem] leading-none tracking-tight sm:text-[1.45rem]">
            Lovy Bee
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {primaryNavigation.map((item) => {
            const active = pathname === item.href || pathname?.startsWith(item.href);
            const collection = Object.values(categoryConfigs).find(c => c.href === item.href);
            const children = collection?.subcategories.filter(sub => products.some(p => p.subcategory === sub.slug));
            const dropdown = collection && children?.length ? collection.slug + "-links" : undefined;
            const open = expanded === item.href;
            return (
              <div key={item.href} className="relative"
                onPointerEnter={event => {
                  if (event.pointerType === "mouse" && !searchOpen) setExpanded(dropdown ? item.href : "");
                }}
                onPointerLeave={event => {
                  if (event.pointerType === "mouse" && !event.currentTarget.contains(document.activeElement)) setExpanded("");
                }}
                onBlur={event => {
                  if (!event.currentTarget.contains(event.relatedTarget)) setExpanded("");
                }}>
                <Link href={item.href} onClick={closeAll}
                  onFocus={() => setExpanded(dropdown ? item.href : "")}
                  onKeyDown={event => {
                    if (!dropdown || event.key !== "ArrowDown") return;
                    event.preventDefault();
                    setExpanded(item.href);
                    requestAnimationFrame(() => document.getElementById(dropdown)?.querySelector("a")?.focus());
                  }}
                  aria-expanded={dropdown ? open : undefined} aria-controls={dropdown}
                  aria-current={active ? "page" : undefined} className={styles.link}>
                  {active && <motion.span aria-hidden="true" className={styles.pill}
                    layoutId={reduce?undefined:"current-nav-pill"} transition={{duration:.25,ease:AGENCY_EASE}} />}
                  {item.label}
                  {dropdown && <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="m3 6 5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>}
                </Link>
                {dropdown && collection && <div hidden={!open} id={dropdown} className={styles.flyout}>
                  <ul>
                    {children?.map(sub => <li key={sub.slug}>
                      <Link onClick={closeAll} href={collectionHref(collection.slug,sub.slug)}>{sub.name}</Link>
                    </li>)}
                  </ul>
                </div>}
              </div>
            );
          })}
        </nav>

        <div className="flex items-center gap-0 sm:gap-1">
          <button
            type="button"
            onClick={toggleSearch}
            aria-expanded={searchOpen}
            aria-controls="site-search"
            aria-label={searchOpen ? "Close search" : "Open search"}
            className={`flex h-11 min-w-11 justify-center items-center gap-2 rounded-full px-2.5 sm:px-3.5 text-[0.8125rem] font-medium transition-colors motion-reduce:transition-none duration-300 ease-[var(--ease-agency)] cursor-pointer ${
              searchOpen
                ? "bg-ink text-paper"
                : "bg-ink/[0.05] text-ink hover:bg-ink/[0.1]"
            }`}
          >
            {searchOpen ? (
              <X className="h-3.5 w-3.5" strokeWidth={1.35} aria-hidden="true" />
            ) : (
              <Search className="h-3.5 w-3.5" strokeWidth={1.35} aria-hidden="true" />
            )}
            <span className="hidden sm:inline">Search</span>
          </button>



          <ShoppingNav onOpen={closeAll} />
          <AccountNav />
          <button
            type="button"
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className={styles.menuToggle+" relative flex h-11 w-11 items-center justify-center rounded-full bg-ink text-paper transition-transform motion-reduce:transition-none duration-300 ease-[var(--ease-agency)] lg:hidden"}
          >
            <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
            <span
              aria-hidden="true"
              className={`absolute h-[1.5px] w-4 bg-current transition-transform duration-500 ease-[var(--ease-agency)] ${
                menuOpen ? "translate-y-0 rotate-45" : "-translate-y-1.5 rotate-0"
              }`}
            />
            <span
              aria-hidden="true"
              className={`absolute h-[1.5px] w-4 bg-current transition-[opacity,scale] motion-reduce:transition-none duration-300 ease-[var(--ease-agency)] ${
                menuOpen ? "opacity-0 scale-x-0" : "opacity-100 scale-x-100"
              }`}
            />
            <span
              aria-hidden="true"
              className={`absolute h-[1.5px] w-4 bg-current transition-transform duration-500 ease-[var(--ease-agency)] ${
                menuOpen ? "translate-y-0 -rotate-45" : "translate-y-1.5 rotate-0"
              }`}
            />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {searchOpen && (
          <motion.div
            id="site-search"
            initial={{ opacity: 0, clipPath: "inset(0% 8% 0% 86% round 2rem)" }}
            animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0% round 2rem)" }}
            exit={{ opacity: 0, clipPath: "inset(0% 8% 0% 86% round 2rem)" }}
            transition={{ duration: reduce ? 0 : 0.28, ease: AGENCY_EASE }}
            className="pointer-events-auto mx-auto mt-3 max-w-[54rem]"
          >
            <div className="bezel-outer bg-paper/90 backdrop-blur-2xl">
              <form
                onSubmit={handleSearchSubmit}
                role="search"
                className="bezel-inner flex flex-col gap-3 p-3 sm:flex-row sm:items-center"
              >
                <label className="sr-only" htmlFor="nav-search-input">
                  Search the catalogue
                </label>
                <input
                  id="nav-search-input"
                  ref={searchInputRef} maxLength={120}
                  type="search"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Search lamps, PS5 stands, patches, Korean nails…"
                  className="field border-0 shadow-none font-display text-xl sm:text-2xl focus:shadow-none"
                />
                <button type="submit" className="btn shrink-0 self-end sm:self-auto">
                  <span>Find products</span>
                  <span className="btn-disc" aria-hidden="true">
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.35} />
                  </span>
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32, ease: AGENCY_EASE }}
            className="on-dark pointer-events-auto fixed inset-0 z-30 overflow-y-auto bg-plum/98 px-5 pb-12 pt-24 backdrop-blur-3xl sm:px-8 lg:hidden"
          >
            <button type="button" className="absolute right-5 top-5 btn btn-glow" onClick={closeAll}>Close <X/></button>
            <nav aria-label="Mobile" className="mx-auto max-w-2xl">
              <ul className="space-y-2">
                {primaryNavigation.map((item, idx) => {
                  const cat = Object.values(categoryConfigs).find((c) => c.href === item.href);
                  return (
                    <motion.li
                      key={item.href}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 12 }}
                      transition={{
                        duration: 0.5,
                        delay: 0.05 + idx * 0.05,
                        ease: AGENCY_EASE,
                      }}
                      className="rounded-3xl bg-white/10 p-4 ring-1 ring-white/20"
                    >
                      <Link
                        href={item.href}
                        onClick={closeAll}
                        className="flex items-center justify-between gap-4"
                      >
                        <span className="font-display text-3xl leading-none text-paper">
                          {item.label}
                        </span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-glow">
                          <ArrowUpRight className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
                        </span>
                      </Link>
                      {cat && (
                        <ul className="mt-3 flex flex-wrap gap-2">
                          {cat.subcategories.filter(sub=>products.some(p=>p.subcategory===sub.slug)).map((sub) => (
                            <li key={sub.slug}>
                              <Link
                                href={collectionHref(cat.slug, sub.slug)}
                                onClick={closeAll}
                                className="inline-block rounded-full bg-blush px-3 py-2 text-sm text-ink transition-colors hover:bg-glow hover:text-ink"
                              >
                                {sub.name}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </motion.li>
                  );
                })}
              </ul>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.35, ease: AGENCY_EASE }}
                className="mt-8"
              >
                <a
                  href={siteConfig.social.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-glow w-full justify-between"
                >
                  <span>{siteConfig.social.instagramHandle} on Instagram</span>
                  <span className="btn-disc" aria-hidden="true">
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.35} />
                  </span>
                </a>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
