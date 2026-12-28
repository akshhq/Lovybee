import type { ReactNode } from "react";
import type { SubcategorySlug } from "@/types/catalog";

const tint = "var(--tint)";
const accent = "var(--bright)";
const icons: Record<SubcategorySlug,ReactNode> = {
  "acne-patches": <>
    <g transform="rotate(-12 40 40)">
      <rect x="18" y="10" width="44" height="60" rx="6" fill="#fff8fb"/>
      <path d="M18 23h44M18 57h44M29 17h22"/>
      <path fill={accent} d="M40 52 27 39c-6-10 6-17 13-9 7-8 19-1 13 9Z"/>
      <path d="M33 34q1-2 3-1" stroke="white"/>
    </g>
    <path fill={tint} d="m58 44 4 9 10 1-8 7 2 10-8-5-9 5 2-10-8-7 10-1Z"/>
  </>,
  "korean-nails": <>
    <rect x="9" y="25" width="19" height="40" rx="9.5" transform="rotate(-15 19 45)" fill={tint}/>
    <rect x="52" y="25" width="19" height="40" rx="9.5" transform="rotate(15 62 45)" fill="#fff"/>
    <rect x="28" y="10" width="24" height="52" rx="12" fill="#fff7fc"/>
    <path d="M29 25q11-7 22 0c1-19-23-19-22 0Z" fill={accent}/>
    <path d="M40 48 34 41c-4-6 3-9 6-5 3-4 10-1 6 5Z" fill={tint}/>
    <path d="m58 39 10 3m-9-8 11 3M15 43l4 7m-6-2 8-3"/>
  </>,
  "lamps-lighting": <>
    <path fill={accent} d="M29 60h22v6q-11 4-22 0Z"/>
    <path fill="#fff3ce" d="M28 17h24c2 10 12 13 8 23 4 9-4 14-8 21H28c-2-6-13-13-8-21-4-10 6-14 8-23Z"/>
    <path d="M21 41q19-10 18-24M23 53q31-19 27-36M32 61q27-21 27-31M44 61q17-13 16-21M12 29l-6-2m11-9-4-5m55 16 6-2M63 18l4-5M40 10V5"/>
  </>,
  "gaming-accessories": <>
    <path fill={tint} d="M23 20q-11 1-15 31C5 73 20 63 28 51h24c8 12 23 22 20 0q-4-30-15-31c-8-1-11 3-17 3s-9-4-17-3Z"/>
    <path strokeWidth="4" d="M17 35h12m-6-6v12"/>
    <circle cx="54" cy="37" r="3" fill="#fff"/><circle cx="62" cy="31" r="3" fill={accent}/>
    <path d="M36 30h8M31 44h3m12 0h3"/>
  </>,
  idols: <>
    <path d="M15 61C-3 43 25 17 40 7c15 10 43 36 25 54Z" fill="#fff1cd"/>
    <path fill={tint} d="M40 15 29 29h22Z"/>
    <path d="M29 30a11 11 0 1 0 22 0ZM24 55q0-7 8-9m16 0q8 2 8 9M40 32v4"/>
    <path fill={accent} d="M40 62Q19 64 16 51q14-1 24 11 10-12 24-11-3 13-24 11Z"/>
    <rect x="15" y="62" width="50" height="7" rx="3.5" fill={tint}/>
  </>,
  "home-decor": <>
    <circle cx="40" cy="41" r="30" fill={tint}/><circle cx="40" cy="41" r="24" fill="#fff9ed"/>
    <path d="M40 17v5m0 38v5M16 41h5m38 0h5M28 30l12 11 13-15" strokeWidth="3"/>
    <circle cx="40" cy="41" r="3" fill={accent}/>
  </>,
  figurines: <>
    <path d="m20 29-2-17 15 8q7-2 14 0l15-8-2 17q9 16-6 22l6 15H20l6-15q-15-6-6-22Z" fill={tint}/>
    <path d="M30 36v3m20-3v3m-14 3h8l-4 4Z"/>
  </>,
  fragrances: <>
    <rect x="17" y="30" width="46" height="39" rx="10" fill={tint}/>
    <path d="M34 30V20h12v10M29 11h22v9H29zM57 12l10-5m-10 11 13 3"/>
    <circle cx="40" cy="49" r="10" fill="white"/>
  </>,
  skincare: <>
    <path d="M20 11h40l-7 49H27Z" fill={tint}/><path d="M27 60v9h26v-9M22 19h36"/>
    <path d="M40 26q-16 21 0 21t0-21Z" fill="white"/>
  </>,
  keychains: <>
    <circle cx="28" cy="22" r="14"/><path d="m32 28 9 9"/>
    <path d="m48 70-19-20c-9-14 9-25 19-12 10-13 28-2 19 12Z" fill={accent}/>
  </>,
  "lip-balm-eyeliner-holders": <>
    <rect x="28" y="8" width="24" height="64" rx="10" fill={tint}/><path d="M28 28h24M28 34h24M34 43v18"/>
  </>,
  "functional-accessories": <>
    <path d="m18 58 26-35 14 14-35 26Z" fill={tint}/><circle cx="52" cy="26" r="15" fill="#fff"/>
    <path d="m43 17 18 18M18 58q-9 12 4 13h11"/>
  </>,
};

export function CategoryIcon({ slug }: { slug: SubcategorySlug }) {
  return <svg viewBox="0 0 80 80" width="80" height="80" fill="none" stroke="currentColor"
    strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <g>{icons[slug]}</g>
  </svg>;
}
