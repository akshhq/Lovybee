"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { analyticsAllowed } from "@/lib/analytics";

const TAG_ID = "GTM-N9Q7SNN2";
const storageKey = "lovybee.analytics-consent.v1";
const preferenceEvent = "lovybee:analytics-preferences";
type Choice = "granted" | "denied";
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

const denied = {
  analytics_storage: "denied", ad_storage: "denied",
  ad_user_data: "denied", ad_personalization: "denied",
} as const;

let initialized = false;
let loaded = false;
let lastConsent: Choice | undefined;

function syncTag(choice: Choice) {
  const w = window as AnalyticsWindow;
  const layer = (w.dataLayer ??= []);
  function gtag(...args: unknown[]) {
    void args;
    // Google requires the arguments object, not an array, for consent commands.
    // eslint-disable-next-line prefer-rest-params
    layer.push(arguments);
  }
  if (!initialized) {
    w.gtag ??= gtag;
    gtag("consent", "default", { ...denied });
    initialized = true;
  }
  if (lastConsent !== choice) {
    gtag("consent", "update", { ...denied, analytics_storage: choice });
    lastConsent = choice;
  }
  if (choice !== "granted" || loaded) return;
  loaded = true;
  // No advertising permission, customer data, custom events or purchase claims.
  gtag("js", new Date());
  layer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  if (document.getElementById("lovybee-google-tag")) return;
  const script = document.createElement("script");
  script.id = "lovybee-google-tag";
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtm.js?id=" + TAG_ID;
  document.head.appendChild(script);
}

export function AnalyticsPreferencesButton() {
  if (!siteConfig.allowIndexing) return null;
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(preferenceEvent))}
      className="underline underline-offset-4 hover:text-glow">
      Analytics preferences
    </button>
  );
}

export function GoogleAnalytics() {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const [choice, setChoice] = useState<Choice | null>(null);
  const [open, setOpen] = useState(false);
  const [onCanonicalHost, setOnCanonicalHost] = useState(false);
  const [hasHash, setHasHash] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (window.location.origin !== "https://lovybee.com") return;
      setOnCanonicalHost(true);
      setHasHash(Boolean(window.location.hash));
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved === "granted" || saved === "denied") setChoice(saved);
        else setOpen(true);
      } catch { setOpen(true); }
    });
    const show = () => setOpen(true);
    const hash = () => setHasHash(Boolean(window.location.hash));
    const storage = (event: StorageEvent) => {
      if (event.key !== storageKey && event.key !== null) return;
      const next = event.newValue;
      if (next !== "granted") syncTag("denied");
      setChoice(next === "granted" || next === "denied" ? next : null);
      if (next !== "granted" && next !== "denied") setOpen(true);
    };
    window.addEventListener(preferenceEvent, show);
    window.addEventListener("hashchange", hash);
    window.addEventListener("storage", storage);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(preferenceEvent, show);
      window.removeEventListener("hashchange", hash);
      window.removeEventListener("storage", storage);
    };
  }, []);
  useEffect(() => {
    if (!onCanonicalHost || !siteConfig.allowIndexing) return;
    syncTag(choice === "granted" && analyticsAllowed(pathname, query, hasHash)
      ? "granted" : "denied");
  }, [onCanonicalHost, pathname, query, hasHash, choice]);

  function decide(next: Choice) {
    if (next === "denied" && loaded) syncTag("denied");
    try { localStorage.setItem(storageKey, next); } catch { /* Session-only choice. */ }
    setChoice(next);
    setOpen(false);
    if (next === "denied" && loaded) window.location.reload();
  }
  if (!onCanonicalHost || !siteConfig.allowIndexing || !open) return null;
  return (
    <aside aria-label="Analytics preferences" className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-xl rounded-panel border border-ink/15 bg-paper p-4 text-ink shadow-lg sm:bottom-5 sm:p-5">
      <h2 className="font-display text-xl">Help us improve LovyBee</h2>
      <p className="mt-2 text-sm leading-relaxed">
        Optional analytics help us understand how shoppers use our catalogue. Essential shopping features work either way.
        You can change your choice in the footer.{" "}
        <a href="/privacy-policy/" className="underline underline-offset-4">Privacy Policy</a>
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => decide("denied")} className="btn btn-line min-h-11 flex-1 justify-center px-3">Reject analytics</button>
        <button type="button" onClick={() => decide("granted")} className="btn btn-line min-h-11 flex-1 justify-center px-3">Allow analytics</button>
      </div>
    </aside>
  );
}
