import type { Product, ProductImage } from "../types/catalog";

export function isProductPhoto(image: ProductImage) {
  return !image.artwork;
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
