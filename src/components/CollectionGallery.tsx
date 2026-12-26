"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { assetUrl } from "@/lib/assets";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from "./BrandIcons";
import styles from "./Collection.module.css";

interface GalleryItem {
  name: string;
  href: string;
  type: string;
  description: string;
  photo?: { src: string; alt: string; preview: string };
  swatches?: string[];
}

function smoothStep(start: number, end: number, x: number) {
  const t = Math.max(0, Math.min(1, (x - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// The reference strip has a shallow top curve and a much stronger lift
// along the bottom. Project those edges onto cards, with a nearer centre.
function pose(offset: number) {
  const distance = Math.abs(offset);
  const x = distance * (0.174 + 0.0046);
  const top = 0.03 * smoothStep(0.3, 0.45, x);
  const bottom = 0.135 * smoothStep(0.12, 0.39, x);
  const recession = smoothStep(0, 1.1, distance);
  const lift = (top + bottom) / (2 * 0.442) + 0.025 * recession;
  // Solve for Z to keep the original image proportions at the projected height.
  const height = 1 - (bottom - top) / 0.442 - 0.13 * recession;
  const depth = 1000 * (1 - 1 / height);
  const shift = offset * (0.90 - 0.08 * Math.min(distance, 2));
  return {
    transform: `translate3d(${shift * 100}%, ${-lift * 100}%, 0)
      perspective(1000px) translateZ(${depth}px) rotateY(${offset * 15}deg)`,
    zIndex: 10 - Math.round(distance * 3),
    opacity: Math.max(0, 1 - smoothStep(2, 2.8, distance)),
  };
}

function Face({ item, front }: { item: GalleryItem; front: boolean }) {
  if (item.photo) {
    return (
      <img
        alt={item.photo.alt}
        src={assetUrl(front ? item.photo.src : item.photo.preview)}
        fetchPriority={front ? "high" : "low"}
        loading={front ? "eager" : "lazy"}
        draggable={false}
      />
    );
  }
  return (
    <span className={styles.typeCard}>
      <span>{item.name}</span>
      {item.swatches?.length ? (
        <span className={styles.swatches} aria-hidden="true">
          {item.swatches.map((colour) => <i key={colour} style={{ background: colour }} />)}
        </span>
      ) : null}
    </span>
  );
}

export function CollectionGallery({ items, collectionHref }: {
  items: GalleryItem[];
  collectionHref: string;
}) {
  const [position, setPosition] = useState(0);
  const [drag, setDrag] = useState(0);
  const frontCard = useRef<HTMLAnchorElement>(null);
  const pointer = useRef<{ id: number; x: number; y: number; pitch: number } | null>(null);
  const swiped = useRef(false);
  const wheelTime = useRef(0);
  const count = items.length;
  if (!count) return <Link href={collectionHref}>View Full Collection</Link>;
  const wrap = (n: number) => ((n % count) + count) % count;
  const index = wrap(position);
  const active = items[index];
  const move = (by: number) => count > 1 && setPosition((current) => current + by);

  // Virtual positions retain their keys when crossing the first/last item.
  const slots = Array.from({ length: Math.min(5, count) }, (_, i) =>
    i - Math.min(2, Math.floor((count - 1) / 2))
  );

  return (
    <div
      className={styles.gallery}
      role="region"
      aria-roledescription="carousel"
      aria-label="Collection products"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        if (event.key === "ArrowLeft") move(-1);
        else if (event.key === "ArrowRight") move(1);
        else if (event.key === "Home") move(-index);
        else if (event.key === "End") move(count - index - 1);
        else return;
        event.preventDefault();
      }}
    >
      <div
        className={styles.stage}
        data-dragging={drag !== 0}
        onWheel={(event) => {
          if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
          if (Math.abs(event.deltaX) > 5 && event.timeStamp - wheelTime.current > 180) {
            move(Math.sign(event.deltaX));
          }
          wheelTime.current = event.timeStamp;
        }}
        onPointerDown={(event) => {
          if (count < 2 || !event.isPrimary || event.button !== 0) return;
          swiped.current = false;
          const pitch = (frontCard.current?.offsetWidth ?? event.currentTarget.clientWidth) * 0.9;
          pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, pitch };
          (event.target as Element).setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const start = pointer.current;
          if (!start || start.id !== event.pointerId) return;
          const dx = event.clientX - start.x;
          if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(event.clientY - start.y)) return;
          swiped.current = true;
          setDrag(Math.max(-1, Math.min(1, dx / start.pitch)));
        }}
        onPointerUp={(event) => {
          const start = pointer.current;
          if (!start || start.id !== event.pointerId) return;
          const dx = event.clientX - start.x;
          if (Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(event.clientY - start.y)) {
            swiped.current = true;
            move(-Math.sign(dx));
          }
          pointer.current = null;
          setDrag(0);
        }}
        onPointerCancel={() => { pointer.current = null; setDrag(0); }}
        onClickCapture={(event) => {
          if (swiped.current && event.detail) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
      >
        {slots.map((offset) => {
          const slot = position + offset;
          const item = items[wrap(slot)];
          const front = offset === 0;
          return (
            <div className={styles.card} key={slot} data-offset={offset} style={pose(offset + drag)}>
              {front ? (
                <Link ref={frontCard} href={item.href} draggable={false} tabIndex={-1} aria-label={item.name}>
                  <Face item={item} front />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={(event) => {
                    event.currentTarget.closest<HTMLElement>('[role="region"]')?.focus({ preventScroll: true });
                    move(offset);
                  }}
                  tabIndex={-1}
                  aria-label={`Show ${item.name}`}
                >
                  <Face item={item} front={false} />
                </button>
              )}
            </div>
          );
        })}
      </div>
      <div className={styles.caption}>
        {count > 1 && (
          <div className={styles.controls}>
            <button type="button" aria-label="Previous product" onClick={() => move(-1)}><ChevronLeft /></button>
            <span className="sr-only" aria-live="polite">Product {index + 1} of {count}</span>
            <button type="button" aria-label="Next product" onClick={() => move(1)}><ChevronRight /></button>
          </div>
        )}
        <div className={styles.details} aria-live="polite" aria-atomic="true">
          <span>{active.type}</span>
          <h2>{active.name}</h2>
          <p>{active.description}</p>
          <Link href={active.href} className={styles.productLink}>
            View Product <ArrowUpRight />
          </Link>
        </div>
        <Link className={styles.fullLink} href={collectionHref}>
          View Full Collection <ArrowRight />
        </Link>
      </div>
    </div>
  );
}
