"use client";

import { ChevronLeft, ChevronRight, ExpandIcon as Expand, CloseIcon as X } from "@/components/BrandIcons";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { assetUrl } from "@/lib/assets";
import type { ProductImage } from "@/types/catalog";

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
  activeIndex: number;
  onSelectIndex: (index: number) => void;
}

const AGENCY_EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

export function ProductGallery({
  images,
  productName,
  activeIndex,
  onSelectIndex,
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

  const handleGalleryKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (images.length <= 1) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  return (
    <div className="min-w-0 space-y-4" onKeyDown={handleGalleryKeyDown}>
      <div className="bezel-outer">
        <div
          className="bezel-inner relative aspect-square bg-paper-deep"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="Open the photo full screen"
            className="absolute inset-0 block cursor-zoom-in"
          >
            <motion.img
              key={current.src}
              src={assetUrl(current.src)}
              alt={current.alt || productName}
              initial={{ opacity: 0.45, scale: 1.01 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: AGENCY_EASE }}
              className="h-full w-full object-cover"
            />
          </button>

          <span className="label pointer-events-none absolute bottom-3.5 left-3.5 rounded-full bg-ink/88 px-3.5 py-2 text-[0.7rem] text-paper shadow-sm">
            {String(safeIndex + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
            {current.label ? ` · ${current.label}` : ""}
          </span>

          <div className="absolute bottom-3.5 right-3.5 flex items-center gap-1.5">
            {images.length > 1 && (
              <div className="flex items-center gap-1 rounded-full bg-paper/92 p-1 ring-1 ring-ink/10 shadow-sm">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink hover:text-paper cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink hover:text-paper cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Zoom fullscreen"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-paper/92 text-ink ring-1 ring-ink/10 shadow-sm transition-colors hover:bg-ink hover:text-paper cursor-pointer"
            >
              <Expand className="h-3.5 w-3.5" strokeWidth={1.35} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {images.length > 1 && (
        <div
          className="flex max-w-full gap-2.5 overflow-x-auto pb-1 sm:gap-3"
          role="group"
          aria-label="Product photos"
        >
          {images.map((img, index) => {
            const active = index === safeIndex;
            return (
              <button
                key={`${img.src}-${index}`}
                type="button"
                onClick={() => onSelectIndex(index)}
                aria-label={`Photo ${index + 1}${img.label ? `: ${img.label}` : ""}`}
                aria-current={active}
                className={`relative h-[4.5rem] w-[4.5rem] shrink-0 overflow-hidden rounded-2xl p-1 transition-all duration-300 ease-[var(--ease-agency)] sm:h-20 sm:w-20 cursor-pointer ${
                  active
                    ? "bg-ink ring-1 ring-ink"
                    : "bg-ink/[0.05] opacity-70 hover:opacity-100"
                }`}
              >
                <span className="block h-full w-full overflow-hidden rounded-xl bg-white">
                  <img src={assetUrl(img.src)} alt="" className="h-full w-full object-cover" />
                </span>
              </button>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${productName} photos`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: AGENCY_EASE }}
            className="on-dark fixed inset-0 z-50 flex items-center justify-center bg-ink/92 p-4 backdrop-blur-2xl sm:p-8"
            onClick={() => setLightboxOpen(false)}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="btn btn-line group absolute right-5 top-5"
            >
              <span>Close</span>
              <span className="btn-disc" aria-hidden="true">
                <X className="h-4 w-4" strokeWidth={1.35} />
              </span>
            </button>

            <div
              className="relative flex max-h-[85vh] w-full max-w-4xl items-center justify-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={assetUrl(current.src)}
                alt={current.alt || productName}
                className="max-h-[85vh] w-auto max-w-full rounded-3xl object-contain"
              />
            </div>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goPrev();
                  }}
                  aria-label="Previous photo"
                  className="btn btn-line group absolute bottom-6 left-6 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2"
                >
                  <ChevronLeft className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goNext();
                  }}
                  aria-label="Next photo"
                  className="btn btn-line group absolute bottom-6 right-6 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" strokeWidth={1.35} aria-hidden="true" />
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
