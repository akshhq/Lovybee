import type { SubcategorySlug } from "@/types/catalog";

export interface RangeTheme {
  wellBg: string;
  stripBg: string;
  pillBg: string;
  pillText: string;
  ctaBg: string;
  ctaHoverBg: string;
}

/**
 * Aqualogica-inspired range colour-coding mapped strictly to Lovy Bee's palette.
 * Each product subcategory gets a subtle pastel/neutral stage so collections feel
 * distinct and immediately scannable across white D2C cards.
 */
export const subcategoryRangeThemes: Record<SubcategorySlug, RangeTheme> = {
  "acne-patches": {
    wellBg: "bg-[#FFEBF2]",
    stripBg: "bg-[#FFEBF2]",
    pillBg: "bg-[#FFE4EE]",
    pillText: "text-[#923D62]",
    ctaBg: "bg-[#923D62]",
    ctaHoverBg: "hover:bg-[#7A3151]",
  },
  "lip-balm-eyeliner-holders": {
    wellBg: "bg-[#F3ECFD]",
    stripBg: "bg-[#F3ECFD]",
    pillBg: "bg-[#E8DDF8]",
    pillText: "text-[#6B3587]",
    ctaBg: "bg-[#923D62]",
    ctaHoverBg: "hover:bg-[#7A3151]",
  },
  keychains: {
    wellBg: "bg-[#FDF0F6]",
    stripBg: "bg-[#FDF0F6]",
    pillBg: "bg-[#FCE3EF]",
    pillText: "text-[#923D62]",
    ctaBg: "bg-[#923D62]",
    ctaHoverBg: "hover:bg-[#7A3151]",
  },
  "lamps-lighting": {
    wellBg: "bg-[#F8F0E5]",
    stripBg: "bg-[#F8F0E5]",
    pillBg: "bg-[#EFE3D3]",
    pillText: "text-[#6D4C2D]",
    ctaBg: "bg-[#252525]",
    ctaHoverBg: "hover:bg-[#3F3833]",
  },
  "gaming-accessories": {
    wellBg: "bg-[#EEF1F5]",
    stripBg: "bg-[#EEF1F5]",
    pillBg: "bg-[#E2E7EE]",
    pillText: "text-[#252525]",
    ctaBg: "bg-[#252525]",
    ctaHoverBg: "hover:bg-[#3F3833]",
  },
  "home-decor": {
    wellBg: "bg-[#F3EFEA]",
    stripBg: "bg-[#F3EFEA]",
    pillBg: "bg-[#E7E0D8]",
    pillText: "text-[#3D352E]",
    ctaBg: "bg-[#252525]",
    ctaHoverBg: "hover:bg-[#3F3833]",
  },
  "functional-accessories": {
    wellBg: "bg-[#F6EEF2]",
    stripBg: "bg-[#F6EEF2]",
    pillBg: "bg-[#ECDEE5]",
    pillText: "text-[#5C3046]",
    ctaBg: "bg-[#252525]",
    ctaHoverBg: "hover:bg-[#3F3833]",
  },
};
