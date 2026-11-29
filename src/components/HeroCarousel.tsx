"use client";

import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { assetUrl } from "@/lib/assets";

interface HeroSlide {
  id: string;
  headline: string;
  highlight: string;
  body: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
  bgClass: string;
  accentClass: string;
  ctaClass: string;
  mainImage: { src: string; alt: string; href: string };
  sideImages: { src: string; alt: string; href: string }[];
}

const slides: HeroSlide[] = [
  {
    id: "unified",
    headline: "Little Things.",
    highlight: "Lovely Living.",
    body: "Discover thoughtfully designed 3D creations, charming accessories and everyday essentials made to add a little more joy to your life.",
    primaryCta: { label: "Explore Collection", href: "/shop/" },
    secondaryCta: { label: "Discover Our Products", href: "#featured-products" },
    bgClass: "bg-gradient-to-br from-[#FFF1F5] via-[#FFF9F6] to-[#EFE8FC]",
    accentClass: "text-[#923D62]",
    ctaClass: "bg-[#923D62] hover:bg-[#7A3151] text-white",
    mainImage: {
      src: "/images/products/3d-creations/lamps-lighting/botanical-leaf-lamp-02.webp",
      alt: "Lovy Bee Botanical Leaf Translucent Table Lamp",
      href: "/products/botanical-leaf-translucent-table-lamp/",
    },
    sideImages: [
      {
        src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-lifestyle.webp",
        alt: "Lovy Bee Star and Heart Hydrocolloid Acne Patches",
        href: "/products/star-heart-hydrocolloid-acne-patches/",
      },
      {
        src: "/images/products/3d-creations/gaming-accessories/ps5-dual-controller-stand-controllers-studio.webp",
        alt: "Lovy Bee PS5 Dual Controller Stand",
        href: "/products/ps5-dual-controller-stand/",
      },
    ],
  },
  {
    id: "beauty",
    headline: "Clearer Skin.",
    highlight: "Carry-Along Charm.",
    body: "Gentle hydrocolloid spot covers in playful Star & Heart or Invisible editions, paired with twist-lock PETG lip balm & eyeliner keychains.",
    primaryCta: { label: "Shop Beauty & Lifestyle", href: "/beauty-lifestyle/" },
    secondaryCta: { label: "View Acne Patches", href: "/shop/?category=beauty-lifestyle&subcategory=acne-patches" },
    bgClass: "bg-gradient-to-br from-[#FFEBF2] via-[#FFF4F8] to-[#E8DDF8]",
    accentClass: "text-[#923D62]",
    ctaClass: "bg-[#923D62] hover:bg-[#7A3151] text-white",
    mainImage: {
      src: "/images/products/beauty-lifestyle/acne-patches/acne-patches-star-heart-lifestyle.webp",
      alt: "Lovy Bee Star and Heart Acne Patches 36-count pack",
      href: "/products/star-heart-hydrocolloid-acne-patches/",
    },
    sideImages: [
      {
        src: "/images/products/beauty-lifestyle/lip-balm-eyeliner-holders/butterfly-lip-balm-eyeliner-keychain.webp",
        alt: "Butterfly Lip Balm and Eyeliner Holder Keychain",
        href: "/products/butterfly-lip-balm-eyeliner-holder-keychain/",
      },
      {
        src: "/images/products/beauty-lifestyle/mini-storage-keychains/butterfly-mini-storage-keychain-lavender.webp",
        alt: "Lavender Butterfly Mini Storage Keychain",
        href: "/products/butterfly-embossed-mini-storage-keychain-lavender/",
      },
    ],
  },
  {
    id: "3d-creations",
    headline: "Sculpted Light.",
    highlight: "Desk Character.",
    body: "Translucent 3D-printed table lamps, matte PlayStation controller stands, and creator-ready accessories crafted for warm spaces and clean setups.",
    primaryCta: { label: "Shop 3D Creations", href: "/3d-creations/" },
    secondaryCta: { label: "Explore Lighting", href: "/shop/?category=3d-creations&subcategory=lamps-lighting" },
    bgClass: "bg-gradient-to-br from-[#F7EFE6] via-[#FFF9F5] to-[#EAE3DA]",
    accentClass: "text-[#7A5B3E]",
    ctaClass: "bg-[#252525] hover:bg-[#3B3531] text-white",
    mainImage: {
      src: "/images/products/3d-creations/lamps-lighting/mountain-peak-lamp-02.webp",
      alt: "Lovy Bee Mountain Peak Ambient Lamp",
      href: "/products/mountain-peak-ambient-lamp/",
    },
    sideImages: [
      {
        src: "/images/products/3d-creations/lamps-lighting/spiral-swirl-lamp-01.webp",
        alt: "Spiral Swirl 3D-Printed Lamp",
        href: "/products/spiral-swirl-3d-printed-lamp/",
      },
      {
        src: "/images/products/3d-creations/gaming-accessories/playstation-icons-controller-stand-controller.webp",
        alt: "PlayStation Symbols Controller Stand",
        href: "/products/playstation-symbols-controller-stand/",
      },
    ],
  },
];

export function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (paused || shouldReduceMotion) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused, shouldReduceMotion]);

  const current = slides[index];

  const prevSlide = () => setIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const nextSlide = () => setIndex((prev) => (prev + 1) % slides.length);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured Lovy Bee collections"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className={`relative border-b border-[#252525]/8 transition-colors duration-500 ${current.bgClass}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0.3, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 1 } : { opacity: 0.3 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
          >
            <div className="lg:col-span-6 space-y-5">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.65rem] font-semibold tracking-tight text-[#252525] leading-[1.06]">
                {current.headline}{" "}
                <span className={current.accentClass}>{current.highlight}</span>
              </h1>

              <p className="text-base sm:text-lg text-[#4E464A] leading-relaxed max-w-xl">
                {current.body}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <Link
                  href={current.primaryCta.href}
                  className={`inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-sm font-semibold transition-colors shadow-sm ${current.ctaClass}`}
                >
                  <span>{current.primaryCta.label}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </Link>
                {current.secondaryCta && (
                  <Link
                    href={current.secondaryCta.href}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#252525] border border-[#252525]/15 text-sm font-semibold hover:border-[#923D62] hover:text-[#923D62] transition-colors"
                  >
                    <span>{current.secondaryCta.label}</span>
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="grid grid-cols-12 gap-3 sm:gap-4 items-stretch">
                <Link
                  href={current.mainImage.href}
                  className="col-span-7 aspect-[4/5] rounded-2xl overflow-hidden bg-white shadow-[var(--shadow-card)] group"
                >
                  <img
                    src={assetUrl(current.mainImage.src)}
                    alt={current.mainImage.alt}
                    className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />
                </Link>

                <div className="col-span-5 flex flex-col gap-3 sm:gap-4">
                  {current.sideImages.map((img) => (
                    <Link
                      key={img.src}
                      href={img.href}
                      className="flex-1 min-h-[135px] rounded-2xl overflow-hidden bg-white shadow-[var(--shadow-card)] group"
                    >
                      <img
                        src={assetUrl(img.src)}
                        alt={img.alt}
                        className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                      />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Carousel Controls */}
        <div className="mt-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2" role="tablist" aria-label="Choose slide">
            {slides.map((slide, idx) => {
              const active = idx === index;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Show slide ${idx + 1}: ${slide.headline} ${slide.highlight}`}
                  onClick={() => setIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    active ? "w-8 bg-[#923D62]" : "w-2.5 bg-[#252525]/20 hover:bg-[#252525]/40"
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous hero slide"
              className="p-2 rounded-full bg-white/90 border border-[#252525]/10 text-[#252525] hover:bg-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next hero slide"
              className="p-2 rounded-full bg-white/90 border border-[#252525]/10 text-[#252525] hover:bg-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
