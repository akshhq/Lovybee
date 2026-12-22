import { orderedCategories, collectionHref } from "./categories";

export interface NavItem {
  label: string;
  href: string;
}

export const primaryNavigation: NavItem[] = [
  { label: "All pieces", href: "/shop/" },
  ...orderedCategories.map(cat => ({ label: cat.name, href: cat.href })),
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

export const footerShelves = orderedCategories.map((cat) => {
  return {
    label: cat.name,
    href: cat.href,
    children: cat.subcategories.map((sub) => ({
      label: sub.name,
      href: collectionHref(cat.slug, sub.slug),
    })),
  };
});
