import { categoryConfigs } from "./categories";

export interface NavItem {
  label: string;
  href: string;
  hasMegaMenu?: boolean;
  categoryKey?: "3d-creations" | "beauty-lifestyle";
}

export const primaryNavigation: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Shop All", href: "/shop/" },
  {
    label: "3D Creations",
    href: "/3d-creations/",
    hasMegaMenu: true,
    categoryKey: "3d-creations",
  },
  {
    label: "Beauty & Lifestyle",
    href: "/beauty-lifestyle/",
    hasMegaMenu: true,
    categoryKey: "beauty-lifestyle",
  },
  { label: "About Us", href: "/about/" },
  { label: "Contact", href: "/contact/" },
];

export const footerQuickLinks = [
  { label: "Home", href: "/" },
  { label: "Shop All", href: "/shop/" },
  { label: "About Us", href: "/about/" },
  { label: "Contact", href: "/contact/" },
  { label: "Privacy Policy", href: "/privacy-policy/" },
  { label: "Terms of Use", href: "/terms/" },
];

export const footerCollectionLinks = [
  {
    label: categoryConfigs["3d-creations"].name,
    href: categoryConfigs["3d-creations"].href,
  },
  ...categoryConfigs["3d-creations"].subcategories.map((sub) => ({
    label: sub.name,
    href: `/shop/?category=3d-creations&subcategory=${sub.slug}`,
  })),
  {
    label: categoryConfigs["beauty-lifestyle"].name,
    href: categoryConfigs["beauty-lifestyle"].href,
  },
  ...categoryConfigs["beauty-lifestyle"].subcategories.map((sub) => ({
    label: sub.name,
    href: `/shop/?category=beauty-lifestyle&subcategory=${sub.slug}`,
  })),
];
