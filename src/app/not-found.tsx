import type { Metadata } from "next";
import { ArrowRight } from "@/components/BrandIcons";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The requested Lovy Bee page or product could not be found.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="lamp-room on-dark rounded-b-[2rem]">
      <div className="mx-auto flex min-h-[75dvh] max-w-[88rem] flex-col justify-center px-5 py-24 sm:px-8">
        <span className="eyebrow-pill self-start">Error 404</span>
        <h1 className="mt-6 text-[clamp(4rem,15vw,12rem)] leading-[0.85] tracking-[-0.04em]">
          <span className="layered layered-glow">Not</span> here.
        </h1>
        <p className="mt-8 max-w-md text-[1.1rem] leading-relaxed text-paper/80">
          That page or product does not exist, or it has moved. Explore the full catalogue to find
          what you were looking for.
        </p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row">
          <Link href="/shop/" className="btn btn-glow group">
            <span>All Products</span>
            <span className="btn-disc" aria-hidden="true">
              <ArrowRight className="h-4 w-4" strokeWidth={1.35} />
            </span>
          </Link>
          <Link href="/" className="btn btn-line group">
            <span>Home</span>
            <span className="btn-disc" aria-hidden="true">
              <ArrowRight className="h-4 w-4" strokeWidth={1.35} />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
