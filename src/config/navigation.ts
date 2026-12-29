import { orderedCategories, collectionHref } from "./categories";

export interface NavItem {
  label: string;
  href: string;
}

export const primaryNavigation: NavItem[] = [
  { label: "All Products", href: "/shop/" },
  ...orderedCategories.map(cat => ({ label: cat.name, href: cat.href })),
  { label: "About", href: "/about/" },
  { label: "Contact", href: "/contact/" },
];

export const footerPageLinks = [
  { label: "All Products", href: "/shop/" },
  { label: "About", href: "/about/" },
  { label: "Contact", href: "/contact/" },
  { label: "Customisation", href: "/contact/?type=custom" },
  { label: "My account", href: "/account/" },
  { label: "Privacy Policy", href: "/privacy-policy/" },
  { label: "Shipping & returns", href: "/shipping-returns/" },
  { label: "Terms of Use", href: "/terms/" },
];

export const footerShelves = (types: Set<string>) => orderedCategories.map((cat) => {
  return {
    label: cat.name,
    href: cat.href,
    children: cat.subcategories.filter(sub => types.has(sub.slug)).map((sub) => ({
      label: sub.name,
      href: collectionHref(cat.slug, sub.slug),
    })),
  };
});
