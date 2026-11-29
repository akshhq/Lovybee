import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="bg-[var(--bg-page)] min-h-[65vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full border-t-2 border-[var(--ink)] pt-8 space-y-5">
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.02em] text-[var(--ink)]">
          404 &mdash; Page not found
        </h1>
        <p className="text-sm sm:text-base text-[var(--ink-muted)] leading-relaxed">
          The page or product you requested is not here. Head back to the catalogue or homepage.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--ink)] text-white text-sm font-semibold hover:bg-[var(--accent)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
            <span>Back Home</span>
          </Link>
          <Link
            href="/shop/"
            className="inline-flex items-center px-6 py-3 border border-[var(--rule-strong)] text-[var(--ink)] text-sm font-semibold hover:border-[var(--ink)] transition-colors"
          >
            <span>Browse All Products</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
