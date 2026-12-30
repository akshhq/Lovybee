import Link from "next/link";
import type { ReactNode } from "react";
import { Breadcrumbs } from "./Breadcrumbs";

const policies = [
  ["Shipping & returns", "/shipping-returns/"],
  ["Privacy Policy", "/privacy-policy/"],
  ["Terms of Use", "/terms/"],
] as const;

export function PolicyPage({ title, children }: { title: typeof policies[number][0]; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 pb-20 pt-5 sm:px-8">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: title }]} />
      <div className="bezel-outer">
        <article className="bezel-inner space-y-7 bg-paper p-5 sm:p-12">
          <header>
            <span className="eyebrow-pill">Draft for review</span>
            <h1 className="mt-4 text-display leading-tight tracking-tight">{title}</h1>
          </header>
          {children}
          <nav aria-label="Related policies and support" className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-ink/10 pt-5">
            <Link href="/contact/" className="btn">Contact Lovy Bee</Link>
            {policies.filter(([name]) => name !== title).map(([name, href]) => (
              <Link key={href} href={href} className="inline-flex min-h-11 items-center text-ui font-semibold text-berry underline underline-offset-4 hover:text-plum">
                {name}
              </Link>
            ))}
          </nav>
        </article>
      </div>
    </div>
  );
}
