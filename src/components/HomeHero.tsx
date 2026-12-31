"use client";

import {motion,useReducedMotion} from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import { assetUrl } from "@/lib/assets";
import { ArrowRight, ChevronLeft, ChevronRight } from "./BrandIcons";
import styles from "./HomeHero.module.css";

const scenes = [
  { name: "spiral", alt: "Blue Spiral Vase lamp and Heart & Star acne patches" },
  { name: "racing", alt: "M3 Motorsport wall clock and Butterfly Korean Nails" },
  { name: "pearl", alt: "Transparent Spiral Vase lamp and Heart Design acne patches" },
];

export function HomeHero() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  // Overlapping hidden pictures still look in-viewport to native lazy loading.
  const [loadRest, setLoadRest] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setLoadRest(true), 1800);
    return () => window.clearTimeout(timer);
  }, []);
  const start = useRef<{ x: number; y: number } | null>(null);
  const move = (step: number) =>
    setActive((index) => (index + step + scenes.length) % scenes.length);

  return (
    <section
      aria-label="LovyBee collections"
      aria-roledescription="carousel"
      className={styles.hero}
      onPointerEnter={() => setLoadRest(true)}
      onFocus={() => setLoadRest(true)}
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
        setLoadRest(true);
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
      <div className={styles.track}>
        {scenes.map(({ name, alt }, index) => (
          <div key={name} className={styles.slide} aria-hidden={active !== index}>
            {(index === 0 || loadRest || active !== 0) && <picture>
              <source media="(max-width:700px)" srcSet={assetUrl("/images/home/"+name+"-mobile.webp")} />
              <img src={assetUrl("/images/home/"+name+".webp")}
                srcSet={assetUrl("/images/home/"+name+"-tablet.webp")+" 1296w, "+assetUrl("/images/home/"+name+".webp")+" 2160w"}
                sizes="100vw" width={2160} height={720} alt={alt} draggable={false}
                fetchPriority={index === 0 ? "high" : "low"}
                loading={index === 0 || active === index ? "eager" : "lazy"} />
            </picture>}
          </div>
        ))}
      </div>
      <div className={styles.brand}>
        <h1 className={styles.mark}>
          <img src={assetUrl(siteConfig.brand.logo.src)} alt={siteConfig.brand.name} width={800} height={800} draggable={false} />
          <span className="sr-only"> — Skin Care &amp; Beauty and Lifestyle</span>
        </h1>
        <p className={styles.slogan}>{siteConfig.brand.tagline}</p>
        <Link className={`btn ${styles.shop}`} href="/shop/"
          onPointerDown={event=>{
            if(reduce || event.pointerType==="mouse")return;
            const el=event.currentTarget,rect=el.getBoundingClientRect();
            el.style.translate=((event.clientX-rect.left-rect.width/2)*.09)+"px 3px";
          }}
          onPointerUp={event=>event.currentTarget.style.removeProperty("translate")}
          onPointerCancel={event=>event.currentTarget.style.removeProperty("translate")}
          onPointerMove={event=>{
            if(reduce || event.pointerType!=="mouse")return;
            const el=event.currentTarget, rect=el.getBoundingClientRect();
            el.style.translate=((event.clientX-rect.left-rect.width/2)*.11)+"px "+((event.clientY-rect.top-rect.height/2)*.26)+"px";
          }}
          onPointerLeave={event=>event.currentTarget.style.removeProperty("translate")}
        >Shop all products <ArrowRight /></Link>
      </div>
      <div className={styles.controls}>
        <button className="icon-action icon-surface" type="button" aria-label="Previous slide" onClick={() => move(-1)}><ChevronLeft /></button>
        {scenes.map(({ name, alt }, index) => (
          <button
            key={name}
            type="button"
            className={`icon-action ${styles.dot}`}
            aria-label={`Show slide ${index + 1}, ${alt}`}
            aria-current={active === index}
            onClick={() => setActive(index)}
          >
            {active===index && <motion.span className={styles.indicator} aria-hidden="true"
              layoutId={reduce?undefined:"campaign-indicator"} transition={{duration:.38,ease:"easeOut"}}/>}
          </button>
        ))}
        <button className="icon-action icon-surface" type="button" aria-label="Next slide" onClick={() => move(1)}><ChevronRight /></button>
      </div>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {active + 1} of {scenes.length}. {scenes[active].alt}
      </span>
    </section>
  );
}
