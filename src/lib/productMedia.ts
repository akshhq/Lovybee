import type { Product, ProductImage } from "../types/catalog";

// Keep the original gallery order and variant indexes. Only the gallery
// may show these campaign graphics or the multi-angle hose clip collage.
const galleryOnly = [
  "mini-mic-flag-cube-fit", "mini-mic-flag-cube-lifestyle",
  "hookah-hose-clip-holder", "spiral-swirl-lamp-variants",
  "acne-patches-star-heart-benefits", "acne-patches-star-heart-features",
  "acne-patches-star-heart-how-it-works", "acne-patches-star-heart-lifestyle",
  "acne-patches-star-heart-shapes", "butterfly-lip-balm-eyeliner-keychain",
  "heart-lip-balm-eyeliner-keychain",
];

export function isProductPhoto(image: ProductImage) {
  return !galleryOnly.some((name) => image.src.endsWith(`/${name}.webp`));
}

export function mainPhoto(product: Product) {
  return isProductPhoto(product.featuredImage)
    ? product.featuredImage
    : product.images.find(isProductPhoto);
}

export function galleryImages(product: Product) {
  const main = mainPhoto(product);
  const photos = product.images.filter(isProductPhoto);
  return [
    ...(main ? [photos.find((image) => image.src === main.src) ?? main] : []),
    ...photos.filter((image) => image.src !== main?.src),
    ...product.images.filter((image) => !isProductPhoto(image)),
  ];
}
