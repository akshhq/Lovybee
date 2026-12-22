import { ArrowUpRight } from "@/components/BrandIcons";
import Link from "next/link";
import { Reveal } from "@/components/MotionPrimitives";
import { getCatalogStats, getSwatchGroups } from "@/lib/catalog";

const layerFill = (color: string) =>
  `repeating-linear-gradient(to bottom, ${color} 0, ${color} 3px, transparent 3px, transparent 4px)`;

export function StatStrip() {
  const stats = getCatalogStats();
  const items = [
    { n: stats.pieces, label: "Catalogue Pieces" },
    { n: stats.shelves, label: "Distinct Shelves" },
    { n: stats.types, label: "Object Types" },
    { n: stats.colourOptions, label: "Colour Finishes" },
  ];

  return (
    <section aria-label="The range in numbers" className="mx-auto max-w-[88rem] px-4 py-8 sm:px-8">
      <Reveal>
        <div className="bezel-outer">
          <dl className="bezel-inner grid grid-cols-2 divide-y divide-ink/[0.06] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {items.map((item) => (
              <div key={item.label} className="px-6 py-7 sm:px-8 sm:py-8">
                <dd className="font-display text-[clamp(2.4rem,4.5vw,3.75rem)] leading-none tracking-[-0.03em] text-ink">
                  {item.n}
                </dd>
                <dt className="label mt-2.5 text-ink-soft">{item.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </Reveal>
    </section>
  );
}

function TypeBars() {
  const { typeCounts } = getCatalogStats();
  const max = Math.max(...typeCounts.map((t) => t.count));
  return (
    <Reveal className="lg:col-span-5">
      <div className="bezel-outer-dark h-full">
        <div className="lamp-room on-dark bezel-inner-dark flex h-full flex-col justify-between p-7 sm:p-9">
          <div>
            <span className="eyebrow-pill">Index</span>
            <h2 className="mt-4 font-display text-2xl text-paper">Pieces by category</h2>
            <ul className="mt-6 space-y-4">
              {typeCounts.map((t) => {
                const is3D = t.category === "lifestyle";
                const color = is3D ? "var(--color-glow)" : "var(--color-blush)";
                return (
                  <li key={t.slug}>
                    <Link
                      href={`/shop/?category=${t.category}&subcategory=${t.slug}`}
                      className="group block"
                    >
                      <span className="flex items-baseline justify-between gap-3 text-[0.9rem] text-paper/90">
                        <span className="transition-colors group-hover:text-glow">{t.name}</span>
                        <span className="label text-paper/65">{t.count}</span>
                      </span>
                      <span className="mt-2 block h-3 overflow-hidden rounded-full bg-white/[0.08] p-[2px]">
                        <span
                          className="block h-full rounded-full transition-transform duration-500 ease-[var(--ease-agency)] origin-left group-hover:scale-x-[1.02]"
                          style={{
                            width: `${(t.count / max) * 100}%`,
                            backgroundImage: layerFill(color),
                            backgroundColor: color,
                          }}
                        />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <p className="label mt-8 flex flex-wrap gap-5 text-paper/70">
            <span className="flex items-center gap-2">
              <i className="inline-block h-2.5 w-2.5 rounded-full bg-glow" /> Lifestyle
            </span>
            <span className="flex items-center gap-2">
              <i className="inline-block h-2.5 w-2.5 rounded-full bg-blush" /> Skin care &amp; Beauty
            </span>
          </p>
        </div>
      </div>
    </Reveal>
  );
}

function Swatches() {
  const groups = getSwatchGroups();
  return (
    <Reveal delay={0.06} className="lg:col-span-4">
      <div className="bezel-outer h-full">
        <div className="bezel-inner flex h-full flex-col p-7 sm:p-9 bg-paper-deep">
          <span className="eyebrow-pill self-start">Pigments</span>
          <h2 className="mt-4 font-display text-2xl text-ink">Physical colour options</h2>
          <ul className="mt-6 space-y-6">
            {groups.map(({ product, swatches }) => (
              <li key={product.id}>
                <Link href={`/products/${product.slug}/`} className="group block">
                  <span className="flex gap-2 rounded-2xl bg-black/[0.04] p-1.5 ring-1 ring-ink/6">
                    {swatches.map((sw) => (
                      <span
                        key={sw.name}
                        title={sw.name}
                        className="h-9 flex-1 rounded-xl ring-1 ring-ink/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)] transition-transform duration-500 ease-[var(--ease-agency)] group-hover:scale-[1.02]"
                        style={{ backgroundColor: sw.hex }}
                      />
                    ))}
                  </span>
                  <span className="mt-3 flex items-center justify-between gap-2 text-[0.95rem] font-medium text-ink transition-colors group-hover:text-berry">
                    <span>
                      {product.name.replace(" Lip Balm & Eyeliner Holder Keychain", " keychain")}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" strokeWidth={1.35} aria-hidden="true" />
                  </span>
                  <span className="label mt-0.5 block text-ink-soft">
                    {swatches.map((s) => s.name).join(" · ")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Reveal>
  );
}

function PatchSizes() {
  const mm = 7;
  return (
    <Reveal delay={0.12} className="lg:col-span-3">
      <div className="bezel-outer h-full">
        <div className="blush-room bezel-inner flex h-full flex-col justify-between p-7 sm:p-9">
          <div>
            <span className="eyebrow-pill">Precision Gauge</span>
            <h2 className="mt-4 font-display text-2xl text-ink">Hydrocolloid scale</h2>
            <svg
              viewBox="0 0 200 124"
              role="img"
              aria-label="A 10 millimetre circle next to a 12 millimetre circle, drawn to relative scale"
              className="mt-6 w-full"
            >
              <circle
                cx={52}
                cy={54}
                r={(10 * mm) / 2}
                fill="#FFFFFF"
                stroke="#17110F"
                strokeWidth={1.25}
              />
              <circle
                cx={142}
                cy={54}
                r={(12 * mm) / 2}
                fill="#FFFFFF"
                stroke="#17110F"
                strokeWidth={1.25}
              />
              <text
                x={52}
                y={114}
                textAnchor="middle"
                className="label"
                fontSize={11}
                fill="currentColor"
              >
                10 mm
              </text>
              <text
                x={142}
                y={114}
                textAnchor="middle"
                className="label"
                fontSize={11}
                fill="currentColor"
              >
                12 mm
              </text>
            </svg>
          </div>

          <div className="mt-8 rounded-2xl bg-white/75 p-4 ring-1 ring-ink/8">
            <p className="font-display text-5xl leading-none text-ink">36</p>
            <p className="label mt-1.5 text-ink-soft">patches per retail pack</p>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

function LayerStack() {
  const shapes = [0, 1, 2].map((k) =>
    Array.from({ length: 44 }, (_, i) => {
      const t = i / 43;
      const base = [
        40 + 46 * Math.sin(t * Math.PI * 0.85 + 0.4) + 10 * Math.sin(t * Math.PI * 7),
        30 + 34 * Math.sin(t * Math.PI) + 6 * Math.sin(t * Math.PI * 12),
        52 - 22 * Math.cos(t * Math.PI * 2) + 16 * Math.sin(t * Math.PI * 3),
      ][k];
      const shift = k === 1 ? 8 * Math.sin(t * Math.PI * 6) : 0;
      return { y: 12 + i * 5, width: Math.max(16, base), shift };
    })
  );

  return (
    <Reveal delay={0.14} className="lg:col-span-12">
      <div className="bezel-outer-dark">
        <div className="lamp-room on-dark bezel-inner-dark flex flex-col justify-between gap-6 p-7 sm:flex-row sm:items-center sm:px-10 sm:py-8">
          <div className="space-y-2">
            <span className="eyebrow-pill">Additive Craft</span>
            <p className="font-display text-2xl text-paper sm:text-3xl">Built layer by layer</p>
          </div>
          <svg viewBox="0 0 540 240" aria-hidden="true" className="h-32 w-full max-w-xl sm:h-40">
            {shapes.map((rows, k) =>
              rows.map((r, i) => (
                <rect
                  key={`${k}-${i}`}
                  x={90 + k * 180 - r.width / 2 + r.shift}
                  y={r.y}
                  width={r.width}
                  height={2.6}
                  rx={1.3}
                  fill={k === 2 ? "var(--color-blush)" : "var(--color-glow)"}
                  opacity={0.45 + 0.55 * (i / 44)}
                />
              ))
            )}
          </svg>
        </div>
      </div>
    </Reveal>
  );
}

export function DataGraphics() {
  return (
    <section aria-label="Material specification summary" className="mx-auto max-w-[88rem] px-4 py-24 sm:px-8">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <TypeBars />
        <Swatches />
        <PatchSizes />
        <LayerStack />
      </div>
    </section>
  );
}
