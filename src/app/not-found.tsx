import { ArrowLeft, Compass } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="bg-[var(--bg-page)] min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full rounded-3xl bg-white border border-[var(--border-subtle)] p-8 sm:p-12 text-center space-y-5 shadow-[var(--shadow-card)]">
        <div className="w-14 h-14 mx-auto rounded-full bg-[#FFF1F5] text-[#923D62] flex items-center justify-center">
          <Compass className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#923D62]">
            Page Not Found
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#252525]">
            404 &mdash; Lost in the Hive
          </h1>
          <p className="text-sm sm:text-base text-[#5E5459] leading-relaxed">
            The page or product you&apos;re looking for may have moved or been updated. Explore
            our full catalogue below.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#252525] text-white text-sm font-semibold hover:bg-[#923D62] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back Home</span>
          </Link>
          <Link
            href="/shop/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#FFF1F5] text-[#923D62] text-sm font-semibold hover:bg-[#E8DDF8] transition-colors"
          >
            <span>Shop All Products</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
