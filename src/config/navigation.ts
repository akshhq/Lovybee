import { categoryConfigs } from "./categories";

export interface NavItem {
  label: string;
  href: string;
}

export const primaryNavigation: NavItem[] = [
  { label: "All pieces", href: "/shop/" },
  { label: "3D Creations", href: "/3d-creations/" },
  { label: "Beauty & Lifestyle", href: "/beauty-lifestyle/" },
  { label: "About", href: "/about/" },
  { label: "Contact", href: "/contact/" },
];

export const footerPageLinks = [
  { label: "All pieces", href: "/shop/" },
  { label: "About", href: "/about/" },
  { label: "Contact", href: "/contact/" },
  { label: "Privacy Policy", href: "/privacy-policy/" },
  { label: "Terms of Use", href: "/terms/" },
];

export const footerShelves = (["3d-creations", "beauty-lifestyle"] as const).map((key) => {
  const cat = categoryConfigs[key];
  return {
    label: cat.name,
    href: cat.href,
    children: cat.subcategories.map((sub) => ({
      label: sub.name,
      href: `/shop/?category=${cat.slug}&subcategory=${sub.slug}`,
    })),
  };
});
