"""Convert brand logo and sorted media files into optimized WebP assets for Next.js static export."""

from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
MEDIA_DIR = ROOT / "media files"
OUT_IMAGES = ROOT / "public" / "images"

MAX_DIMENSION = 1400
WEBP_QUALITY = 84


def crop_black_bars(img: Image.Image) -> Image.Image:
    """Trim iPhone/WhatsApp screenshot header/footer bars (including status icons) cleanly."""
    rgb = img.convert("RGB")
    width, height = rgb.size
    pixels = rgb.load()

    def row_bg_fraction(y: int) -> float:
        step = max(1, width // 60)
        samples = [pixels[x, y] for x in range(0, width, step)]
        dark = sum(1 for (r, g, b) in samples if r < 22 and g < 22 and b < 22)
        return dark / len(samples)

    # Scan outward from the middle of the image to find the photo top and bottom boundaries
    mid = height // 2
    top = mid
    while top > 0 and row_bg_fraction(top - 1) < 0.88:
        top -= 1

    bottom = mid
    while bottom < height - 1 and row_bg_fraction(bottom + 1) < 0.88:
        bottom += 1

    if top > 10 or bottom < height - 10:
        return img.crop((0, top, width, bottom + 1))
    return img


def save_webp(src: Path, dst: Path, max_dim: int = MAX_DIMENSION, quality: int = WEBP_QUALITY, strip_bars: bool = False) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as raw:
        img = ImageOps.exif_transpose(raw)
        if strip_bars:
            img = crop_black_bars(img)
        if img.mode not in ("RGB", "RGBA"):
            img = img.convert("RGB")
        img.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
        img.save(dst, format="WEBP", quality=quality, method=6)


def main() -> None:
    logo_src = ROOT / "logo.jpg"
    brand_dir = OUT_IMAGES / "brand"
    brand_dir.mkdir(parents=True, exist_ok=True)

    # Logo WebP + favicon/apple-icon PNGs
    save_webp(logo_src, brand_dir / "lovybee-logo.webp", max_dim=800, quality=90)
    with Image.open(logo_src) as raw_logo:
        logo_img = ImageOps.exif_transpose(raw_logo).convert("RGBA")
        apple_icon = logo_img.resize((180, 180), Image.Resampling.LANCZOS)
        apple_icon.save(ROOT / "public" / "apple-touch-icon.png", format="PNG")
        favicon = logo_img.resize((64, 64), Image.Resampling.LANCZOS)
        favicon.save(ROOT / "public" / "favicon.png", format="PNG")

    converted = 0
    for src in sorted(MEDIA_DIR.rglob("*.jpeg")):
        rel = src.relative_to(MEDIA_DIR).with_suffix(".webp")
        dst = OUT_IMAGES / "products" / rel
        strip = src.name == "skull-controller-stand.jpeg"
        save_webp(src, dst, strip_bars=strip)
        converted += 1

    print(f"Optimized logo + {converted} product images to {OUT_IMAGES}")


if __name__ == "__main__":
    main()
