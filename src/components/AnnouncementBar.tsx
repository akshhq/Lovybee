"use client";

import { Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { siteConfig } from "@/config/site";

export function AnnouncementBar() {
  const [dismissed, setDismissed] = useState(false);

  if (!siteConfig.announcementBar.enabled || dismissed) {
    return null;
  }

  return (
    <div className="relative bg-[#923D62] text-white text-xs sm:text-sm py-2 px-9">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2 text-center">
        <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#F9D7E4]" aria-hidden="true" />
        <p className="font-medium tracking-wide">
          {siteConfig.announcementBar.text}{" "}
          {siteConfig.announcementBar.ctaLabel && siteConfig.announcementBar.ctaHref && (
            <Link
              href={siteConfig.announcementBar.ctaHref}
              className="underline underline-offset-4 font-semibold text-[#FFE6EF] hover:text-white ml-1 whitespace-nowrap"
            >
              {siteConfig.announcementBar.ctaLabel}
            </Link>
          )}
        </p>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
