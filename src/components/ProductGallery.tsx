"use client";

import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { assetUrl } from "@/lib/assets";
import type { ProductImage } from "@/types/catalog";

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  is3D?: boolean;
}

export function ProductGallery({
  images,
  productName,
  activeIndex,
  onSelectIndex,
  is3D = false,
}: ProductGalleryProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const safeIndex = Math.min(Math.max(activeIndex, 0), Math.max(images.length - 1, 0));
  const current = images[safeIndex] ?? images[0];

  const goPrev = useCallback(() => {
    onSelectIndex((safeIndex - 1 + images.length) % images.length);
  }, [images.length, onSelectIndex, safeIndex]);

  const goNext = useCallback(() => {
    onSelectIndex((safeIndex + 1) % images.length);
  }, [images.length, onSelectIndex, safeIndex]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft" && images.length > 1) goPrev();
      if (e.key === "ArrowRight" && images.length > 1) goNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, images.length, lightboxOpen]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || images.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (delta > 45) goPrev();
    if (delta < -45) goNext();
    touchStartX.current = null;
  };

  return (
    <div className="space-y-3">
      {/* Main Image Stage */}
      <div
        className={`relative aspect-square overflow-hidden ${
          is3D ? "bg-[#EAE4D7]" : "rounded-xl bg-[#FCEBF1]"
        }`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={current.src}
            src={assetUrl(current.src)}
            alt={current.alt || productName}
            initial={{ opacity: 0.4 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.4 }}
            transition={{ duration: 0.18 }}
            className="w-full h-full object-cover cursor-zoom-in"
            onClick={() => setLightboxOpen(true)}
          />
        </AnimatePresence>

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Open fullscreen image preview"
          className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 bg-[var(--bg-surface)]/95 text-xs font-medium text-[var(--ink)] border border-[var(--rule)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
        >
          <Expand className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Zoom</span>
        </button>

        {images.length > 1 && (
          <div className="absolute bottom-3.5 left-3.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous image"
              className="p-2 bg-[var(--bg-surface)]/95 text-[var(--ink)] border border-[var(--rule)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next image"
              className="p-2 bg-[var(--bg-surface)]/95 text-[var(--ink)] border border-[var(--rule)] hover:bg-[var(--bg-surface)] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {images.map((img, index) => {
            const active = index === safeIndex;
            return (
              <button
                key={`${img.src}-${index}`}
                type="button"
                onClick={() => onSelectIndex(index)}
                aria-label={`View image ${index + 1}${img.label ? `: ${img.label}` : ""}`}
                className={`relative shrink-0 w-16 h-16 sm:w-20 sm:h-20 overflow-hidden border-2 transition-opacity cursor-pointer ${
                  is3D ? "" : "rounded-lg"
                } ${
                  active
                    ? "border-[var(--ink)] opacity-100"
                    : "border-transparent opacity-65 hover:opacity-100"
                }`}
              >
                <img
                  src={assetUrl(img.src)}
                  alt={img.alt}
                  className="w-full h-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#1B1718]/90 flex items-center justify-center p-4 sm:p-8"
            onClick={() => setLightboxOpen(false)}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close fullscreen preview"
              className="absolute top-4 right-4 p-2.5 bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" strokeWidth={1.75} />
            </button>

            <div
              className="relative max-w-4xl w-full max-h-[85vh] flex items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={assetUrl(current.src)}
                alt={current.alt || productName}
                className="max-h-[85vh] w-auto max-w-full object-contain"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous image"
                    className="absolute left-2 sm:-left-12 top-1/2 -translate-y-1/2 p-2.5 bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next image"
                    className="absolute right-2 sm:-right-12 top-1/2 -translate-y-1/2 p-2.5 bg-white/15 text-white hover:bg-white/25 transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" strokeWidth={1.75} />
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
