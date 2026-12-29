"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { assetUrl } from "@/lib/assets";
import { buildContextualImageAlt } from "@/lib/seo";
import type { ProductImage } from "@/types/catalog";
import { ChevronLeft, ChevronRight, CloseIcon, ExpandIcon } from "./BrandIcons";
import styles from "./ProductDetail.module.css";

interface ProductGalleryProps {
  images: ProductImage[];
  productName: string;
  activeIndex: number;
  onSelectIndex: (index: number) => void;
  frames: string[];
}

function wrap(index: number, count: number) {
  return ((index % count) + count) % count;
}

export function ProductGallery({
  images, productName, activeIndex, onSelectIndex, frames,
}: ProductGalleryProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const thumbnails = useRef<HTMLDivElement>(null);
  const start = useRef<{ id: number; x: number; y: number; frame: number } | null>(null);
  const dragged = useRef(false);
  const [frame, setFrame] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const rotating = frame !== null;
  const current = images[activeIndex];
  const count = rotating ? frames.length : images.length;
  const index = frame ?? activeIndex;
  const currentAlt = buildContextualImageAlt(current, activeIndex, images.length, images);

  useEffect(() => {
    const row = thumbnails.current;
    const thumb = row?.children[activeIndex];
    if (!row || !thumb) return;
    const bounds = row.getBoundingClientRect();
    const item = thumb.getBoundingClientRect();
    if (item.left < bounds.left) row.scrollLeft += item.left - bounds.left - 4;
    if (item.right > bounds.right) row.scrollLeft += item.right - bounds.right + 4;
  }, [activeIndex, rotating]);

  useEffect(() => {
    if (frame===null) return;
    // Warm just the adjacent angles after the active one has priority.
    const timer=window.setTimeout(()=>{
      for(const offset of [-1,1]){
        const neighbor=new Image();
        neighbor.fetchPriority="low";
        neighbor.src=assetUrl(frames[wrap(frame+offset,frames.length)]);
      }
    },90);
    return ()=>window.clearTimeout(timer);
  },[frame,frames]);

  function step(by: number) {
    const next = wrap(index + by, count);
    if (rotating) setFrame(next);
    else onSelectIndex(next);
  }

  function track(event: PointerEvent<HTMLElement>) {
    const origin = start.current;
    if (!origin || origin.id !== event.pointerId) return;
    const dx = origin.x - event.clientX;
    const dy = origin.y - event.clientY;
    if (Math.abs(dx) < 6 || Math.abs(dx) <= Math.abs(dy)) return;
    dragged.current = true;
    if (rotating) {
      const pitch = Math.max(6, event.currentTarget.clientWidth / count);
      setFrame(wrap(origin.frame + Math.round(dx / pitch), count));
    } else if (event.type === "pointerup" && Math.abs(dx) > 32) {
      step(Math.sign(dx));
    }
  }

  const gestures = {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      if (!event.isPrimary || event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      start.current = { id: event.pointerId, x: event.clientX, y: event.clientY, frame: index };
      dragged.current = false;
    },
    onPointerMove: track,
    onPointerUp(event: PointerEvent<HTMLElement>) {
      track(event);
      start.current = null;
    },
    onPointerCancel() { start.current = null; },
  };

  const arrows = count > 1 && (
    <div className={styles.arrows}>
      <button type="button" onClick={() => step(-1)} aria-label={rotating ? "Previous angle" : "Previous photo"}>
        <ChevronLeft />
      </button>
      <button type="button" onClick={() => step(1)} aria-label={rotating ? "Next angle" : "Next photo"}>
        <ChevronRight />
      </button>
    </div>
  );

  return (
    <div
      className={styles.gallery}
      role="region"
      aria-label={`${productName} gallery`}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "ArrowLeft") step(-1);
        else if (event.key === "ArrowRight") step(1);
        else if (rotating && event.key === "Escape") setFrame(null);
        else return;
        event.preventDefault();
      }}
    >
      <div className={styles.stage}>
        {rotating ? (
          <div
            className={styles.turntable}
            role="group"
            tabIndex={0}
            aria-label={`${productName} 360° view. Drag or use the left and right arrow keys.`}
            {...gestures}
          >
            <img
              src={assetUrl(frames[frame])} fetchPriority="high"
              alt={`${productName}, angle ${frame + 1} of ${count}`}
              draggable={false}
              onError={() => { setFrame(null); setFailed(true); }}
            />
          </div>
        ) : (
          <button
            type="button"
            className={styles.photo}
            aria-label="Open the photo full screen"
            {...gestures}
            onClick={(event) => {
              if (!event.detail || !dragged.current) dialog.current?.showModal();
            }}
          >
            <img src={assetUrl(current.src)} alt={currentAlt || productName} draggable={false} fetchPriority="high" />
            <span><ExpandIcon /></span>
          </button>
        )}
        {arrows}
        {count>1 && <span className={styles.counter} aria-hidden="true">{index+1} / {count}</span>}
      </div>

      <div className={styles.strip}>
        {rotating ? (
          <p className="text-sm">Drag to rotate. Use ← or → to step.</p>
        ) : (
          <div ref={thumbnails} className={styles.thumbnails} role="group" aria-label="Product photos">
            {images.map((image, i) => (
              <button
                key={image.src}
                type="button"
                aria-current={i === activeIndex}
                aria-label={`Photo ${i + 1}${image.label ? ": " + image.label : ""}`}
                onClick={() => onSelectIndex(i)}
              >
                <img src={assetUrl(image.src)} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
        <span className="sr-only" aria-live="polite" aria-atomic="true">
          <span className="sr-only">{rotating ? "Angle" : currentAlt} </span>
          Image {index + 1} of {count}
        </span>
      </div>

      {frames.length > 1 && !failed && (
        <button
          type="button"
          className={styles.switchView}
          onClick={() => setFrame(rotating ? null : 0)}
        >
          {rotating ? "Back to photos" : "View 360°"}
        </button>
      )}
      {failed && <p role="status">The 360° view is unavailable. Showing photos.</p>}

      <dialog
        ref={dialog}
        aria-label={`${productName} photos`}
        className={styles.lightbox}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}>
          <CloseIcon />
        </button>
        <img src={assetUrl(current.src)} alt={currentAlt || productName} draggable={false} {...gestures} />
        {arrows}
      </dialog>
    </div>
  );
}
