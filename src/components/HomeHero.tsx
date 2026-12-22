"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/assets";
import { ArrowRight, ChevronLeft, ChevronRight } from "./BrandIcons";
import styles from "./HomeHero.module.css";

const scenes = [
  { name: "bloom", alt: "Botanical Leaf lamp with lavender butterfly and pink floral keychains" },
  { name: "motorsport", alt: "Motorsport M-Series wall clock with a red heart keychain" },
  { name: "peaks", alt: "Mountain Peak lamp, Invisible Circle acne patches and a lavender butterfly keychain" },
];

export function HomeHero({ packPhoto }: { packPhoto?: string }) {
  const [active, setActive] = useState(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const move = (step: number) =>
    setActive((index) => (index + step + scenes.length) % scenes.length);

  return (
    <section
      aria-label="Lovy Bee collections"
      aria-roledescription="carousel"
      className={styles.hero}
      onKeyDown={(event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "ArrowLeft") move(-1);
        else if (event.key === "ArrowRight") move(1);
        else if (event.key === "Home") setActive(0);
        else if (event.key === "End") setActive(scenes.length - 1);
        else return;
        event.preventDefault();
      }}
      onTouchStart={({ touches }) => {
        start.current = touches.length === 1 ? { x: touches[0].clientX, y: touches[0].clientY } : null;
      }}
      onTouchCancel={() => { start.current = null; }}
      onTouchEnd={({ changedTouches }) => {
        if (!start.current) return;
        const dx = changedTouches[0].clientX - start.current.x;
        const dy = changedTouches[0].clientY - start.current.y;
        start.current = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
      }}
    >
      <div className={styles.track} style={{ transform: `translateX(-${active * 100}%)` }}>
        {scenes.map(({ name, alt }, index) => (
          <div key={name} className={styles.slide} aria-hidden={active !== index}>
            <picture>
              <source media="(max-width: 700px)" srcSet={assetUrl(`/images/home/${name}-mobile.webp`)} />
              <img
                src={assetUrl(`/images/home/${name}.webp`)}
                alt={alt}
                width={2160}
                height={720}
                draggable={false}
                fetchPriority={index === 0 ? "high" : "low"}
                loading={index === 0 ? "eager" : "lazy"}
              />
            </picture>
            {name === "peaks" && packPhoto && (
              <div className={styles.pack}>
                <img src={assetUrl(packPhoto)} alt="" loading="lazy" fetchPriority="low" draggable={false} />
              </div>
            )}
          </div>
        ))}
      </div>
      <div className={styles.brand}>
        <h1 className={styles.mark}>
          <img src={assetUrl(siteConfig.brand.logo.src)} alt={siteConfig.brand.name} draggable={false} />
        </h1>
        <Link className={styles.shop} href="/shop/">Shop all products <ArrowRight /></Link>
      </div>
      <div className={styles.controls}>
        <button type="button" aria-label="Previous slide" onClick={() => move(-1)}><ChevronLeft /></button>
        {scenes.map(({ name, alt }, index) => (
          <button
            key={name}
            type="button"
            className={styles.dot}
            aria-label={`Show slide ${index + 1}, ${alt}`}
            aria-current={active === index}
            onClick={() => setActive(index)}
          />
        ))}
        <button type="button" aria-label="Next slide" onClick={() => move(1)}><ChevronRight /></button>
      </div>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {active + 1} of {scenes.length}. {scenes[active].alt}
      </span>
    </section>
  );
}
